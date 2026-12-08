import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AccountStatus, BillingInterval, NetworkType, Prisma, TransactionStatus, TransactionType, UserRole } from '@prisma/client';
import { z } from 'zod';
import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import { requireAdmin, requireAuth } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { loginAgent } from '../services/authService';
import {
  createDataBundle,
  grantSubscriptionDays,
  grantTrialExtension,
  publishUssdFlow,
  rollbackUssdFlow,
  updateUserAccountStatus,
  upsertNetworkProfile,
  upsertSubscriptionPlan,
} from '../services/configService';
import { listAdminSettings, upsertAdminSettings } from '../services/settingsService';

const router = Router();

const adminLoginSchema = z.object({
  email: z.string().min(3).max(255).optional(),
  identifier: z.string().min(3).max(255).optional(),
  password: z.string().min(1).max(128),
});

router.post('/login', validate(adminLoginSchema), async (req, res, next) => {
  try {
    const identifier = String(req.body.email ?? req.body.identifier ?? '').trim();
    const password = String(req.body.password ?? '');
    if (!identifier) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Admin email is required');
    }

    // Allow env-configured admin credentials (auto-provisions ADMIN user in DB on first login)
    if (
      env.ADMIN_PASSWORD &&
      identifier.toLowerCase() === env.ADMIN_EMAIL.toLowerCase() &&
      password === env.ADMIN_PASSWORD
    ) {
      const passwordHash = await bcrypt.hash(password, 10);
      const user = await prisma.user.upsert({
        where: { email: env.ADMIN_EMAIL.toLowerCase() },
        update: {
          role: UserRole.ADMIN,
          accountStatus: AccountStatus.ACTIVE,
          passwordHash,
        },
        create: {
          fullName: env.ADMIN_NAME,
          email: env.ADMIN_EMAIL.toLowerCase(),
          phone: env.ADMIN_PHONE,
          passwordHash,
          role: UserRole.ADMIN,
          accountStatus: AccountStatus.ACTIVE,
          trialConsumed: true,
          entitlement: {
            create: {
              status: 'ACTIVE',
              paidUntil: new Date(Date.now() + 3650 * 24 * 60 * 60 * 1000),
            },
          },
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          role: true,
          accountStatus: true,
        },
      });
      const token = jwt.sign({ sub: user.id, role: user.role }, env.JWT_SECRET, {
        expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
      });
      res.status(200).json({ token, user });
      return;
    }

    const result = await loginAgent({ identifier, password });
    if (result.user.role !== UserRole.ADMIN) {
      throw new AppError(403, 'FORBIDDEN', 'This account does not have ADMIN privileges.');
    }
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

router.use(requireAuth, requireAdmin);

const publishFlowSchema = z.object({
  network: z.nativeEnum(NetworkType),
  transactionType: z.string().min(2).max(64),
  configuration: z.record(z.unknown()),
  enabled: z.boolean().default(false),
  markVerified: z.boolean().default(false),
});

const rollbackFlowSchema = z.object({
  network: z.nativeEnum(NetworkType),
  transactionType: z.string().min(2).max(64),
  targetVersion: z.number().int().positive(),
});

const networkProfileSchema = z.object({
  network: z.nativeEnum(NetworkType),
  configuration: z.record(z.unknown()),
});

const createBundleSchema = z.object({
  network: z.nativeEnum(NetworkType),
  name: z.string().min(1).max(120),
  allowance: z.string().min(1).max(64),
  price: z.number().positive(),
  validity: z.string().min(1).max(64),
  providerOption: z.string().min(1).max(64),
  active: z.boolean().default(true),
});

const userStatusSchema = z.object({
  accountStatus: z.nativeEnum(AccountStatus),
});

const trialExtendSchema = z.object({
  extraDays: z.number().int().min(1).max(3650),
});

const grantSubscriptionSchema = z.object({
  days: z.number().int().min(1).max(3650),
  mode: z.enum(['ACTIVE', 'TRIAL']).default('ACTIVE'),
});

const upsertPlanSchema = z.object({
  code: z.string().min(2).max(32),
  name: z.string().min(2).max(120),
  price: z.number().positive(),
  currency: z.string().length(3).default('GHS'),
  billingInterval: z.nativeEnum(BillingInterval),
  durationDays: z.number().int().min(1).max(366),
  active: z.boolean().default(true),
});

router.post('/ussd-flows/publish', validate(publishFlowSchema), async (req, res, next) => {
  try {
    const flow = await publishUssdFlow(req.body);
    res.status(201).json({ flow });
  } catch (err) {
    next(err);
  }
});

router.post('/ussd-flows/rollback', validate(rollbackFlowSchema), async (req, res, next) => {
  try {
    const { network, transactionType, targetVersion } = req.body;
    const flow = await rollbackUssdFlow(network, transactionType, targetVersion);
    res.status(200).json({ flow });
  } catch (err) {
    next(err);
  }
});

router.put('/networks', validate(networkProfileSchema), async (req, res, next) => {
  try {
    const profile = await upsertNetworkProfile(req.body.network, req.body.configuration);
    res.status(200).json({ network: profile });
  } catch (err) {
    next(err);
  }
});

router.post('/bundles', validate(createBundleSchema), async (req, res, next) => {
  try {
    const bundle = await createDataBundle(req.body);
    res.status(201).json({ bundle });
  } catch (err) {
    next(err);
  }
});

router.patch('/users/:id/status', validate(userStatusSchema), async (req, res, next) => {
  try {
    const user = await updateUserAccountStatus(String(req.params.id), req.body.accountStatus);
    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
});

router.post('/users/:id/trial-extend', validate(trialExtendSchema), async (req, res, next) => {
  try {
    const entitlement = await grantTrialExtension(String(req.params.id), req.body.extraDays);
    res.status(200).json({ entitlement });
  } catch (err) {
    next(err);
  }
});

router.post('/users/:id/subscription', validate(grantSubscriptionSchema), async (req, res, next) => {
  try {
    const entitlement = await grantSubscriptionDays(
      String(req.params.id),
      req.body.days,
      req.body.mode,
    );
    res.status(200).json({ entitlement });
  } catch (err) {
    next(err);
  }
});

const handleUpsertPlan: import('express').RequestHandler = async (req, res, next) => {
  try {
    const plan = await upsertSubscriptionPlan(req.body);
    res.status(200).json({ plan });
  } catch (err) {
    next(err);
  }
};

router.put('/plans', validate(upsertPlanSchema), handleUpsertPlan);
router.post('/plans', validate(upsertPlanSchema), handleUpsertPlan);

function resolveDateBounds(
  period: string,
  fromRaw?: string,
  toRaw?: string,
): { gte?: Date; lte?: Date } | null {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

  if (period === 'daily') {
    return { gte: startOfToday, lte: endOfToday };
  }
  if (period === 'weekly') {
    const start = new Date(startOfToday);
    start.setDate(start.getDate() - 6);
    return { gte: start, lte: endOfToday };
  }
  if (period === 'monthly') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    return { gte: start, lte: endOfToday };
  }
  if (period === 'custom' && (fromRaw || toRaw)) {
    const bounds: { gte?: Date; lte?: Date } = {};
    if (fromRaw) {
      const d = new Date(fromRaw);
      if (!Number.isNaN(d.getTime())) {
        bounds.gte = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
      }
    }
    if (toRaw) {
      const d = new Date(toRaw);
      if (!Number.isNaN(d.getTime())) {
        bounds.lte = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
      }
    } else if (bounds.gte) {
      bounds.lte = new Date(
        bounds.gte.getFullYear(),
        bounds.gte.getMonth(),
        bounds.gte.getDate(),
        23,
        59,
        59,
        999,
      );
    }
    return bounds.gte || bounds.lte ? bounds : null;
  }
  return null;
}

async function getPaymentBreakdown() {
  const dailyBounds = resolveDateBounds('daily')!;
  const weeklyBounds = resolveDateBounds('weekly')!;
  const monthlyBounds = resolveDateBounds('monthly')!;

  const [dailyAgg, weeklyAgg, monthlyAgg, totalAgg] = await Promise.all([
    prisma.payment.aggregate({
      where: { status: 'SUCCESS', createdAt: dailyBounds },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.payment.aggregate({
      where: { status: 'SUCCESS', createdAt: weeklyBounds },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.payment.aggregate({
      where: { status: 'SUCCESS', createdAt: monthlyBounds },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.payment.aggregate({
      where: { status: 'SUCCESS' },
      _sum: { amount: true },
      _count: true,
    }),
  ]);

  return {
    daily: { amountGhs: Number(dailyAgg._sum.amount ?? 0), count: dailyAgg._count },
    weekly: { amountGhs: Number(weeklyAgg._sum.amount ?? 0), count: weeklyAgg._count },
    monthly: { amountGhs: Number(monthlyAgg._sum.amount ?? 0), count: monthlyAgg._count },
    total: { amountGhs: Number(totalAgg._sum.amount ?? 0), count: totalAgg._count },
  };
}

// --- Feature-rich Admin Panel APIs ---

router.get('/overview', async (_req, res, next) => {
  try {
    const [
      totalAgents,
      activeAgents,
      suspendedAgents,
      trialCount,
      paidCount,
      expiredCount,
      totalTransactions,
      successfulTxAgg,
      paymentBreakdown,
      recentUsers,
      recentTransactions,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { accountStatus: 'ACTIVE' } }),
      prisma.user.count({ where: { accountStatus: 'SUSPENDED' } }),
      prisma.subscriptionEntitlement.count({ where: { status: 'TRIAL' } }),
      prisma.subscriptionEntitlement.count({ where: { status: 'ACTIVE' } }),
      prisma.subscriptionEntitlement.count({ where: { status: 'EXPIRED' } }),
      prisma.transaction.count(),
      prisma.transaction.aggregate({
        where: { status: 'SUCCESSFUL' },
        _sum: { amount: true },
        _count: true,
      }),
      getPaymentBreakdown(),
      prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        take: 6,
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          role: true,
          accountStatus: true,
          createdAt: true,
          entitlement: {
            select: { status: true, trialExpiresAt: true, paidUntil: true },
          },
        },
      }),
      prisma.transaction.findMany({
        orderBy: { createdAt: 'desc' },
        take: 8,
        include: {
          user: { select: { fullName: true, phone: true } },
        },
      }),
    ]);

    res.status(200).json({
      kpis: {
        totalAgents,
        activeAgents,
        suspendedAgents,
        trialCount,
        paidCount,
        expiredCount,
        totalTransactions,
        successfulTransactions: successfulTxAgg._count,
        successfulTransactionVolumeGhs: Number(successfulTxAgg._sum.amount ?? 0),
        successfulPaymentsCount: paymentBreakdown.total.count,
        subscriptionRevenueGhs: paymentBreakdown.total.amountGhs,
      },
      paymentBreakdown,
      recentUsers,
      recentTransactions,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/users', async (req, res, next) => {
  try {
    const q = String(req.query.q ?? '').trim();
    const status = String(req.query.status ?? '').trim();
    const page = Math.max(1, Number(req.query.page ?? 1) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 25) || 25));
    const skip = (page - 1) * limit;

    const where: Prisma.UserWhereInput = {};
    if (status === 'ACTIVE' || status === 'SUSPENDED') {
      where.accountStatus = status as AccountStatus;
    }
    if (q) {
      where.OR = [
        { fullName: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          role: true,
          accountStatus: true,
          createdAt: true,
          entitlement: true,
          _count: { select: { transactions: true, payments: true } },
        },
      }),
    ]);

    res.status(200).json({
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/users/:id', async (req, res, next) => {
  try {
    const targetId = String(req.params.id);
    if (targetId === req.user!.id) {
      throw new AppError(400, 'CANNOT_DELETE_SELF', 'You cannot delete your own active admin account.');
    }
    const existing = await prisma.user.findUnique({
      where: { id: targetId },
      select: { id: true, email: true },
    });
    if (!existing) {
      throw new AppError(404, 'USER_NOT_FOUND', 'User account not found.');
    }
    await prisma.user.delete({ where: { id: targetId } });
    res.status(200).json({ deleted: true, id: targetId, email: existing.email });
  } catch (err) {
    next(err);
  }
});

const userRoleSchema = z.object({
  role: z.nativeEnum(UserRole),
});

router.patch('/users/:id/role', validate(userRoleSchema), async (req, res, next) => {
  try {
    const user = await prisma.user.update({
      where: { id: String(req.params.id) },
      data: { role: req.body.role },
      select: { id: true, fullName: true, email: true, role: true },
    });
    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
});

router.get('/transactions', async (req, res, next) => {
  try {
    const network = String(req.query.network ?? '').trim();
    const type = String(req.query.type ?? '').trim();
    const status = String(req.query.status ?? '').trim();
    const period = String(req.query.period ?? 'all').trim();
    const from = String(req.query.from ?? '').trim();
    const to = String(req.query.to ?? '').trim();
    const q = String(req.query.q ?? '').trim();

    const where: Prisma.TransactionWhereInput = {};
    if (network) where.network = network as NetworkType;
    if (type) where.transactionType = type as TransactionType;
    if (status) where.status = status as TransactionStatus;

    const dateBounds = resolveDateBounds(period, from, to);
    if (dateBounds) where.createdAt = dateBounds;

    if (q) {
      where.OR = [
        { recipientNumber: { contains: q, mode: 'insensitive' } },
        { providerReference: { contains: q, mode: 'insensitive' } },
        { user: { fullName: { contains: q, mode: 'insensitive' } } },
        { user: { phone: { contains: q, mode: 'insensitive' } } },
      ];
    }

    const page = Math.max(1, Number(req.query.page ?? 1) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 25) || 25));
    const skip = (page - 1) * limit;

    const successfulWhere: Prisma.TransactionWhereInput = {
      ...where,
      status: TransactionStatus.SUCCESSFUL,
    };
    const [transactions, totalCount, successfulAgg, mtnAgg, telecelAgg, atAgg] = await Promise.all([
      prisma.transaction.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          user: { select: { fullName: true, email: true, phone: true } },
        },
      }),
      prisma.transaction.count({ where }),
      prisma.transaction.aggregate({ where: successfulWhere, _sum: { amount: true }, _count: true }),
      prisma.transaction.aggregate({ where: { ...successfulWhere, network: NetworkType.MTN }, _sum: { amount: true }, _count: true }),
      prisma.transaction.aggregate({ where: { ...successfulWhere, network: NetworkType.TELECEL }, _sum: { amount: true }, _count: true }),
      prisma.transaction.aggregate({ where: { ...successfulWhere, network: NetworkType.AT }, _sum: { amount: true }, _count: true }),
    ]);

    res.status(200).json({
      summary: {
        totalCount,
        successfulCount: successfulAgg._count,
        totalVolumeGhs: Number(successfulAgg._sum?.amount ?? 0),
        mtnVolumeGhs: Number(mtnAgg._sum?.amount ?? 0),
        mtnCount: mtnAgg._count,
        telecelVolumeGhs: Number(telecelAgg._sum?.amount ?? 0),
        telecelCount: telecelAgg._count,
        atVolumeGhs: Number(atAgg._sum?.amount ?? 0),
        atCount: atAgg._count,
      },
      pagination: {
        page,
        limit,
        total: totalCount,
        totalPages: Math.max(1, Math.ceil(totalCount / limit)),
      },
      transactions,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/payments', async (req, res, next) => {
  try {
    const period = String(req.query.period ?? 'all').trim();
    const status = String(req.query.status ?? '').trim();
    const from = String(req.query.from ?? '').trim();
    const to = String(req.query.to ?? '').trim();
    const q = String(req.query.q ?? '').trim();

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    const dateBounds = resolveDateBounds(period, from, to);
    if (dateBounds) where.createdAt = dateBounds;
    if (q) {
      where.OR = [
        { reference: { contains: q, mode: 'insensitive' } },
        { user: { fullName: { contains: q, mode: 'insensitive' } } },
        { user: { email: { contains: q, mode: 'insensitive' } } },
        { user: { phone: { contains: q, mode: 'insensitive' } } },
      ];
    }

    const page = Math.max(1, Number(req.query.page ?? 1) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 25) || 25));
    const skip = (page - 1) * limit;

    const [breakdown, filteredSuccessAgg, totalPayments, payments] = await Promise.all([
      getPaymentBreakdown(),
      prisma.payment.aggregate({
        where: { ...where, status: 'SUCCESS' },
        _sum: { amount: true },
        _count: true,
      }),
      prisma.payment.count({ where }),
      prisma.payment.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          user: { select: { fullName: true, email: true, phone: true } },
          plan: { select: { code: true, name: true } },
        },
      }),
    ]);

    res.status(200).json({
      summary: {
        ...breakdown,
        filteredAmountGhs: Number(filteredSuccessAgg._sum.amount ?? 0),
        filteredSuccessCount: filteredSuccessAgg._count,
      },
      pagination: {
        page,
        limit,
        total: totalPayments,
        totalPages: Math.max(1, Math.ceil(totalPayments / limit)),
      },
      payments,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/plans', async (_req, res, next) => {
  try {
    const plans = await prisma.subscriptionPlan.findMany({
      orderBy: { price: 'asc' },
    });
    res.status(200).json({ plans });
  } catch (err) {
    next(err);
  }
});

router.get('/ussd-flows', async (_req, res, next) => {
  try {
    const flows = await prisma.ussdFlowProfile.findMany({
      orderBy: [{ network: 'asc' }, { transactionType: 'asc' }, { version: 'desc' }],
    });
    res.status(200).json({ flows });
  } catch (err) {
    next(err);
  }
});

router.get('/bundles', async (_req, res, next) => {
  try {
    const bundles = await prisma.dataBundle.findMany({
      orderBy: [{ network: 'asc' }, { price: 'asc' }],
    });
    res.status(200).json({ bundles });
  } catch (err) {
    next(err);
  }
});

const toggleBundleSchema = z.object({
  active: z.boolean(),
});

router.patch('/bundles/:id', validate(toggleBundleSchema), async (req, res, next) => {
  try {
    const bundle = await prisma.dataBundle.update({
      where: { id: String(req.params.id) },
      data: { active: req.body.active },
    });
    res.status(200).json({ bundle });
  } catch (err) {
    next(err);
  }
});

router.get('/settings', async (_req, res, next) => {
  try {
    const settings = await listAdminSettings();
    res.status(200).json({ settings });
  } catch (err) {
    next(err);
  }
});

const updateSettingsSchema = z.object({
  settings: z
    .array(
      z.object({
        key: z.string().min(1),
        value: z.string(),
      }),
    )
    .min(1),
});

router.put('/settings', validate(updateSettingsSchema), async (req, res, next) => {
  try {
    const adminId = req.user!.id;
    const settings = await upsertAdminSettings(req.body.settings, adminId);
    res.status(200).json({ settings });
  } catch (err) {
    next(err);
  }
});

export default router;
