package com.easymomo.app.ui.history

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.outlined.ReceiptLong
import androidx.compose.material.icons.outlined.Close
import androidx.compose.material.icons.outlined.DateRange
import androidx.compose.material.icons.outlined.ExpandLess
import androidx.compose.material.icons.outlined.ExpandMore
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.Sync
import androidx.compose.material.icons.outlined.Tune
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DatePickerDialog
import androidx.compose.material3.DateRangePicker
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.material3.rememberDateRangePickerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.easymomo.app.data.local.TransactionEntity
import com.easymomo.app.domain.model.NetworkType
import com.easymomo.app.domain.model.TransactionStatus
import com.easymomo.app.domain.model.TransactionType
import com.easymomo.app.ui.theme.EasyMoMoCard
import com.easymomo.app.ui.theme.EmeraldPrimary
import com.easymomo.app.ui.theme.EmeraldPrimaryContainer
import com.easymomo.app.ui.theme.EmptyStateView
import com.easymomo.app.ui.theme.NetworkBadge
import com.easymomo.app.ui.theme.OnEmeraldPrimaryContainer
import com.easymomo.app.ui.theme.StatusError
import com.easymomo.app.ui.theme.StatusPill
import com.easymomo.app.ui.theme.StatusSuccess
import com.easymomo.app.ui.theme.StatusWarning
import com.easymomo.app.ui.theme.TerminalBackground
import com.easymomo.app.ui.theme.TerminalBorder
import com.easymomo.app.ui.theme.TextPrimary
import com.easymomo.app.ui.theme.TextSecondary
import java.text.DecimalFormat
import java.text.DecimalFormatSymbols
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.TimeZone

private val NETWORK_FILTERS = listOf(NetworkType.MTN, NetworkType.AT, NetworkType.TELECEL)
private val TYPE_FILTERS = listOf(
    TransactionType.CASH_IN,
    TransactionType.CASH_OUT,
    TransactionType.DATA,
    TransactionType.AIRTIME,
    TransactionType.EVD_AIRTIME
)
private val STATUS_FILTERS = listOf(
    TransactionStatus.SUCCESSFUL,
    TransactionStatus.FAILED,
    TransactionStatus.UNKNOWN,
    TransactionStatus.AWAITING_VERIFICATION
)

private val DATE_PILL_ORDER = listOf(
    HistoryDateRange.TODAY,
    HistoryDateRange.YESTERDAY,
    HistoryDateRange.WEEK,
    HistoryDateRange.MONTH,
    HistoryDateRange.CUSTOM,
    HistoryDateRange.ALL
)

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun HistoryScreen(
    viewModel: HistoryReportsViewModel,
    onBack: () -> Unit
) {
    val filter by viewModel.filter.collectAsStateWithLifecycle()
    val transactions by viewModel.filteredTransactions.collectAsStateWithLifecycle()
    val pendingSync by viewModel.pendingSyncCount.collectAsStateWithLifecycle()
    val syncMsg by viewModel.syncMessage.collectAsStateWithLifecycle()
    val todayBreakdown by viewModel.todayBreakdown.collectAsStateWithLifecycle()

    var selectedTx by remember { mutableStateOf<TransactionEntity?>(null) }
    var showSummaryDetails by remember { mutableStateOf(true) }
    var showSearchBar by remember { mutableStateOf(false) }
    var showFilterSheet by remember { mutableStateOf(false) }
    var showCustomDatePicker by remember { mutableStateOf(false) }

    val dateFmt = remember { SimpleDateFormat("dd MMM, HH:mm", Locale.US) }
    val shortDayFmt = remember { SimpleDateFormat("dd MMM", Locale.US) }
    val amountFmt = remember { DecimalFormat("#,##0.00", DecimalFormatSymbols(Locale.US)) }

    val activeFilterCount = remember(filter) {
        listOfNotNull(
            filter.network,
            filter.type,
            filter.status,
            filter.sortOrder.takeIf { it != HistorySortOrder.NEWEST }?.name
        ).size
    }

    Scaffold(
        containerColor = TerminalBackground,
        topBar = {
            TopAppBar(
                colors = TopAppBarDefaults.topAppBarColors(containerColor = TerminalBackground),
                title = {
                    Column {
                        Text(
                            text = "Transactions",
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.Bold
                        )
                        if (pendingSync > 0) {
                            Text(
                                text = "$pendingSync pending sync",
                                style = MaterialTheme.typography.labelSmall,
                                color = StatusWarning
                            )
                        }
                    }
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                },
                actions = {
                    IconButton(onClick = { showSearchBar = !showSearchBar }) {
                        Icon(
                            imageVector = if (showSearchBar) Icons.Outlined.Close else Icons.Outlined.Search,
                            contentDescription = "Search"
                        )
                    }
                    IconButton(onClick = { showFilterSheet = true }) {
                        if (activeFilterCount > 0) {
                            BadgedBox(
                                badge = {
                                    Badge(containerColor = EmeraldPrimary, contentColor = Color.White) {
                                        Text(activeFilterCount.toString())
                                    }
                                }
                            ) {
                                Icon(Icons.Outlined.Tune, contentDescription = "Filter & Sort")
                            }
                        } else {
                            Icon(Icons.Outlined.Tune, contentDescription = "Filter & Sort")
                        }
                    }
                    IconButton(onClick = viewModel::syncNow) {
                        Icon(Icons.Outlined.Sync, contentDescription = "Sync ($pendingSync pending)")
                    }
                }
            )
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
        ) {
            // Single clean date-range selector strip
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 14.dp, vertical = 4.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                DATE_PILL_ORDER.forEach { range ->
                    val selected = filter.dateRange == range
                    val isCustom = range == HistoryDateRange.CUSTOM
                    val label = if (isCustom && selected && filter.customStartMs != null) {
                        val s = filter.customStartMs!!
                        val e = filter.customEndMs ?: s
                        if (s == e) shortDayFmt.format(Date(s))
                        else "${shortDayFmt.format(Date(s))} - ${shortDayFmt.format(Date(e))}"
                    } else {
                        range.label
                    }
                    Surface(
                        modifier = Modifier.clickable {
                            if (isCustom) showCustomDatePicker = true
                            else viewModel.updateDateRange(range)
                        },
                        shape = RoundedCornerShape(20.dp),
                        color = if (selected) EmeraldPrimary else MaterialTheme.colorScheme.surface,
                        border = BorderStroke(
                            1.dp,
                            if (selected) EmeraldPrimary else TerminalBorder
                        )
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp)
                        ) {
                            if (isCustom) {
                                Icon(
                                    imageVector = Icons.Outlined.DateRange,
                                    contentDescription = null,
                                    modifier = Modifier.size(14.dp),
                                    tint = if (selected) Color.White else TextSecondary
                                )
                            }
                            Text(
                                text = label,
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium,
                                color = if (selected) Color.White else TextPrimary
                            )
                        }
                    }
                }
            }

            // Core status quick filters at a glance (All | Successful | Pending | Failed)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 14.dp, vertical = 2.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                val quickStatuses = listOf(
                    null to "All Status",
                    TransactionStatus.SUCCESSFUL to "Successful",
                    TransactionStatus.UNKNOWN to "Pending",
                    TransactionStatus.FAILED to "Failed"
                )
                quickStatuses.forEach { (st, label) ->
                    val selected = filter.status == st?.code
                    val (activeBg, activeFg) = when (st) {
                        TransactionStatus.SUCCESSFUL -> StatusSuccess to Color.White
                        TransactionStatus.FAILED -> StatusError to Color.White
                        TransactionStatus.UNKNOWN -> StatusWarning to Color.White
                        else -> EmeraldPrimary to Color.White
                    }
                    Surface(
                        modifier = Modifier.clickable {
                            if (st == null) {
                                viewModel.updateStatusFilter(null)
                            } else {
                                viewModel.updateStatusFilter(if (selected) null else st.code)
                            }
                        },
                        shape = RoundedCornerShape(16.dp),
                        color = if (selected) activeBg else MaterialTheme.colorScheme.surface,
                        border = BorderStroke(1.dp, if (selected) activeBg else TerminalBorder)
                    ) {
                        Text(
                            text = label,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium,
                            color = if (selected) activeFg else TextSecondary,
                            modifier = Modifier.padding(horizontal = 11.dp, vertical = 5.dp)
                        )
                    }
                }
            }

            // Collapsible search input
            AnimatedVisibility(visible = showSearchBar || filter.query.isNotBlank()) {
                OutlinedTextField(
                    value = filter.query,
                    onValueChange = viewModel::updateQuery,
                    leadingIcon = { Icon(Icons.Outlined.Search, contentDescription = null) },
                    trailingIcon = {
                        if (filter.query.isNotBlank()) {
                            IconButton(onClick = { viewModel.updateQuery("") }) {
                                Icon(Icons.Outlined.Close, contentDescription = "Clear search")
                            }
                        }
                    },
                    placeholder = { Text("Search phone, reference, or ID...") },
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 14.dp, vertical = 6.dp)
                )
            }

            syncMsg?.let { msg ->
                Text(
                    text = msg,
                    style = MaterialTheme.typography.labelSmall,
                    color = EmeraldPrimary,
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 2.dp)
                )
            }

            // Active filter pills (only shown when secondary filters are applied)
            if (activeFilterCount > 0) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState())
                        .padding(horizontal = 14.dp, vertical = 4.dp),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    filter.network?.let { net ->
                        ActiveFilterBadge(
                            label = NetworkType.fromCode(net).shortName,
                            onClear = { viewModel.updateNetworkFilter(null) }
                        )
                    }
                    filter.type?.let { type ->
                        val typeLabel = if (type == HistoryReportsViewModel.AIRTIME_DATA_FILTER_CODE) {
                            "Data/Air"
                        } else {
                            TransactionType.fromCode(type).displayName
                        }
                        ActiveFilterBadge(
                            label = typeLabel,
                            onClear = { viewModel.updateTypeFilter(null) }
                        )
                    }
                    filter.status?.let { st ->
                        ActiveFilterBadge(
                            label = TransactionStatus.fromCode(st).displayName,
                            onClear = { viewModel.updateStatusFilter(null) }
                        )
                    }
                    if (filter.sortOrder != HistorySortOrder.NEWEST) {
                        ActiveFilterBadge(
                            label = "Sort: ${filter.sortOrder.label}",
                            onClear = { viewModel.setSortOrder(HistorySortOrder.NEWEST) }
                        )
                    }
                    TextButton(
                        onClick = viewModel::clearSecondaryFilters,
                        contentPadding = PaddingValues(horizontal = 8.dp, vertical = 0.dp)
                    ) {
                        Text("Reset", style = MaterialTheme.typography.labelSmall)
                    }
                }
            }

            // Main scrollable feed: Summary Hero Card + Transaction List
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                item(key = "summary_card") {
                    val summaryTitle = when (filter.dateRange) {
                        HistoryDateRange.ALL, HistoryDateRange.TODAY -> "Today's Summary"
                        HistoryDateRange.YESTERDAY -> "Yesterday's Summary"
                        HistoryDateRange.WEEK -> "This Week's Summary"
                        HistoryDateRange.MONTH -> "This Month's Summary"
                        HistoryDateRange.CUSTOM -> {
                            val s = filter.customStartMs
                            val e = filter.customEndMs ?: s
                            if (s != null && e != null) {
                                if (s == e) "Summary • ${shortDayFmt.format(Date(s))}"
                                else "Summary • ${shortDayFmt.format(Date(s))} - ${shortDayFmt.format(Date(e))}"
                            } else "Custom Summary"
                        }
                    }

                    EasyMoMoCard(modifier = Modifier.fillMaxWidth()) {
                        // Top Total Header
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { showSummaryDetails = !showSummaryDetails },
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                Text(
                                    text = summaryTitle,
                                    style = MaterialTheme.typography.labelMedium,
                                    color = TextSecondary
                                )
                                Text(
                                    text = "GHS ${amountFmt.format(todayBreakdown.totalAmount)}",
                                    style = MaterialTheme.typography.headlineSmall,
                                    fontWeight = FontWeight.Bold,
                                    color = TextPrimary
                                )
                            }
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Surface(
                                    shape = RoundedCornerShape(16.dp),
                                    color = EmeraldPrimaryContainer
                                ) {
                                    Text(
                                        text = "${todayBreakdown.successfulCount} ok",
                                        style = MaterialTheme.typography.labelSmall,
                                        fontWeight = FontWeight.SemiBold,
                                        color = OnEmeraldPrimaryContainer,
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                    )
                                }
                                Icon(
                                    imageVector = if (showSummaryDetails) Icons.Outlined.ExpandLess else Icons.Outlined.ExpandMore,
                                    contentDescription = if (showSummaryDetails) "Collapse" else "Expand",
                                    tint = TextSecondary
                                )
                            }
                        }

                        // Compact status counts if any pending/failed
                        if (todayBreakdown.pendingCount > 0 || todayBreakdown.failedCount > 0) {
                            Spacer(modifier = Modifier.height(4.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                if (todayBreakdown.pendingCount > 0) {
                                    Text(
                                        text = "${todayBreakdown.pendingCount} pending",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = StatusWarning
                                    )
                                }
                                if (todayBreakdown.failedCount > 0) {
                                    Text(
                                        text = "${todayBreakdown.failedCount} failed",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = StatusError
                                    )
                                }
                            }
                        }

                        AnimatedVisibility(visible = showSummaryDetails) {
                            Column(modifier = Modifier.padding(top = 12.dp)) {
                                // At-a-glance Network Switcher: All | MTN | Telecel | AT
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .horizontalScroll(rememberScrollState()),
                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    val isAllNet = filter.network == null
                                    NetworkSwitchPill(
                                        label = "All",
                                        dotColor = EmeraldPrimary,
                                        selected = isAllNet,
                                        activeBg = EmeraldPrimary,
                                        activeContent = Color.White,
                                        onClick = {
                                            viewModel.updateNetworkFilter(null)
                                            viewModel.updateTypeFilter(null)
                                        }
                                    )
                                    NETWORK_FILTERS.forEach { net ->
                                        val isNetSelected = filter.network == net.code
                                        val (netBg, netFg, dotColor) = when (net) {
                                            NetworkType.MTN -> Triple(Color(0xFFFFCC00), Color(0xFF1A1A1A), Color(0xFFFFCC00))
                                            NetworkType.TELECEL -> Triple(Color(0xFFE60000), Color.White, Color(0xFFE60000))
                                            else -> Triple(Color(0xFF1565C0), Color.White, Color(0xFF1565C0))
                                        }
                                        NetworkSwitchPill(
                                            label = net.shortName,
                                            dotColor = dotColor,
                                            selected = isNetSelected,
                                            activeBg = netBg,
                                            activeContent = netFg,
                                            onClick = {
                                                viewModel.updateNetworkFilter(if (isNetSelected) null else net.code)
                                            }
                                        )
                                    }
                                }

                                val activeSummaryNetwork = when (filter.network) {
                                    NetworkType.TELECEL.code -> NetworkType.TELECEL
                                    NetworkType.AT.code -> NetworkType.AT
                                    else -> NetworkType.MTN
                                }
                                val activeSummary = todayBreakdown.networks.firstOrNull {
                                    it.network == activeSummaryNetwork
                                } ?: NetworkDailySummary(network = activeSummaryNetwork)

                                val palette = when (activeSummaryNetwork) {
                                    NetworkType.TELECEL -> SummaryPillPalette(
                                        baseBg = Color(0xFFFFEBEE),
                                        borderColor = Color(0xFFE60000),
                                        titleColor = Color(0xFFB71C1C),
                                        countColor = Color(0xFFD32F2F),
                                        activeBg = Color(0xFFE60000),
                                        activeContent = Color.White
                                    )
                                    NetworkType.AT -> SummaryPillPalette(
                                        baseBg = Color(0xFFE3F2FD),
                                        borderColor = Color(0xFF1565C0),
                                        titleColor = Color(0xFF0D47A1),
                                        countColor = Color(0xFF1565C0),
                                        activeBg = Color(0xFF1565C0),
                                        activeContent = Color.White
                                    )
                                    else -> SummaryPillPalette(
                                        baseBg = Color(0xFFFFF8E1),
                                        borderColor = Color(0xFFFFCC00),
                                        titleColor = Color(0xFF5A4A00),
                                        countColor = Color(0xFF7A6200),
                                        activeBg = Color(0xFFFFCC00),
                                        activeContent = Color(0xFF1A1A1A)
                                    )
                                }

                                Spacer(modifier = Modifier.height(10.dp))
                                Text(
                                    text = "${activeSummaryNetwork.shortName} Successful • Tap to filter",
                                    style = MaterialTheme.typography.labelSmall,
                                    fontWeight = FontWeight.SemiBold,
                                    color = palette.titleColor
                                )
                                Spacer(modifier = Modifier.height(6.dp))
                                val isCashInSelected = filter.network == activeSummaryNetwork.code &&
                                    filter.type == TransactionType.CASH_IN.code &&
                                    filter.status == TransactionStatus.SUCCESSFUL.code
                                val isCashOutSelected = filter.network == activeSummaryNetwork.code &&
                                    filter.type == TransactionType.CASH_OUT.code &&
                                    filter.status == TransactionStatus.SUCCESSFUL.code
                                val isDataAirSelected = filter.network == activeSummaryNetwork.code &&
                                    filter.type == HistoryReportsViewModel.AIRTIME_DATA_FILTER_CODE &&
                                    filter.status == TransactionStatus.SUCCESSFUL.code
                                val isTotalSelected = filter.network == activeSummaryNetwork.code &&
                                    filter.type == null &&
                                    filter.status == TransactionStatus.SUCCESSFUL.code

                                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        NetworkCategorySummaryTile(
                                            title = "Cash In",
                                            amountText = "GHS ${amountFmt.format(activeSummary.cashInAmount)}",
                                            countText = "${activeSummary.cashInCount} tx",
                                            selected = isCashInSelected,
                                            palette = palette,
                                            modifier = Modifier.weight(1f),
                                            onClick = { viewModel.toggleNetworkSuccessfulFilter(activeSummaryNetwork, TransactionType.CASH_IN.code) }
                                        )
                                        NetworkCategorySummaryTile(
                                            title = "Cash Out",
                                            amountText = "GHS ${amountFmt.format(activeSummary.cashOutAmount)}",
                                            countText = "${activeSummary.cashOutCount} tx",
                                            selected = isCashOutSelected,
                                            palette = palette,
                                            modifier = Modifier.weight(1f),
                                            onClick = { viewModel.toggleNetworkSuccessfulFilter(activeSummaryNetwork, TransactionType.CASH_OUT.code) }
                                        )
                                    }
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        NetworkCategorySummaryTile(
                                            title = "Data/Air",
                                            amountText = "GHS ${amountFmt.format(activeSummary.airtimeDataAmount)}",
                                            countText = "${activeSummary.airtimeDataCount} tx",
                                            selected = isDataAirSelected,
                                            palette = palette,
                                            modifier = Modifier.weight(1f),
                                            onClick = { viewModel.toggleNetworkSuccessfulFilter(activeSummaryNetwork, HistoryReportsViewModel.AIRTIME_DATA_FILTER_CODE) }
                                        )
                                        NetworkCategorySummaryTile(
                                            title = "Total",
                                            amountText = "GHS ${amountFmt.format(activeSummary.totalAmount)}",
                                            countText = "${activeSummary.totalCount} tx",
                                            selected = isTotalSelected,
                                            palette = palette,
                                            modifier = Modifier.weight(1f),
                                            onClick = { viewModel.toggleNetworkSuccessfulFilter(activeSummaryNetwork, null) }
                                        )
                                    }
                                }
                            }
                        }
                    }
                }

                // Section header with live count
                item(key = "list_header") {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 2.dp, vertical = 2.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "${transactions.size} ${if (transactions.size == 1) "Transaction" else "Transactions"}",
                            style = MaterialTheme.typography.labelMedium,
                            fontWeight = FontWeight.SemiBold,
                            color = TextSecondary
                        )
                        Text(
                            text = filter.sortOrder.label,
                            style = MaterialTheme.typography.labelSmall,
                            color = EmeraldPrimary,
                            modifier = Modifier.clickable { showFilterSheet = true }
                        )
                    }
                }

                if (transactions.isEmpty()) {
                    item(key = "empty_state") {
                        EmptyStateView(
                            icon = Icons.AutoMirrored.Outlined.ReceiptLong,
                            title = "No Transactions Found",
                            subtitle = "Try another date range or clear filters. Transactions are stored offline locally."
                        )
                    }
                } else {
                    items(
                        transactions,
                        key = { it.localId },
                        contentType = { "transaction" }
                    ) { tx ->
                        HistoryTransactionCard(
                            tx = tx,
                            dateFmt = dateFmt,
                            amountFmt = amountFmt,
                            onClick = { selectedTx = tx }
                        )
                    }
                }
            }
        }
    }

    // Filter & Sort Bottom Sheet
    if (showFilterSheet) {
        ModalBottomSheet(onDismissRequest = { showFilterSheet = false }) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Filter & Sort",
                        style = MaterialTheme.typography.titleLarge,
                        fontWeight = FontWeight.Bold
                    )
                    TextButton(
                        onClick = {
                            viewModel.clearSecondaryFilters()
                        }
                    ) {
                        Text("Reset All")
                    }
                }

                // Sort Order
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Sort By", style = MaterialTheme.typography.labelLarge, color = TextSecondary)
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        HistorySortOrder.entries.forEach { order ->
                            FilterChip(
                                selected = filter.sortOrder == order,
                                onClick = { viewModel.setSortOrder(order) },
                                label = { Text(order.label) }
                            )
                        }
                    }
                }

                // Network
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Network", style = MaterialTheme.typography.labelLarge, color = TextSecondary)
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        FilterChip(
                            selected = filter.network == null,
                            onClick = { viewModel.updateNetworkFilter(null) },
                            label = { Text("All") }
                        )
                        NETWORK_FILTERS.forEach { net ->
                            FilterChip(
                                selected = filter.network == net.code,
                                onClick = { viewModel.updateNetworkFilter(if (filter.network == net.code) null else net.code) },
                                label = { Text(net.shortName) }
                            )
                        }
                    }
                }

                // Transaction Type
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Transaction Type", style = MaterialTheme.typography.labelLarge, color = TextSecondary)
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        FilterChip(
                            selected = filter.type == null,
                            onClick = { viewModel.updateTypeFilter(null) },
                            label = { Text("All") }
                        )
                        TYPE_FILTERS.forEach { t ->
                            FilterChip(
                                selected = filter.type == t.code,
                                onClick = { viewModel.updateTypeFilter(if (filter.type == t.code) null else t.code) },
                                label = { Text(t.displayName) }
                            )
                        }
                    }
                }

                // Status
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Status", style = MaterialTheme.typography.labelLarge, color = TextSecondary)
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        FilterChip(
                            selected = filter.status == null,
                            onClick = { viewModel.updateStatusFilter(null) },
                            label = { Text("All") }
                        )
                        STATUS_FILTERS.forEach { st ->
                            FilterChip(
                                selected = filter.status == st.code,
                                onClick = { viewModel.updateStatusFilter(if (filter.status == st.code) null else st.code) },
                                label = { Text(st.displayName) }
                            )
                        }
                    }
                }

                Button(
                    onClick = { showFilterSheet = false },
                    modifier = Modifier.fillMaxWidth(),
                    colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary, contentColor = Color.White)
                ) {
                    Text("Done", fontWeight = FontWeight.SemiBold)
                }
                Spacer(modifier = Modifier.height(12.dp))
            }
        }
    }

    // Transaction Audit Trail Bottom Sheet
    selectedTx?.let { tx ->
        val eventsFlow = remember(tx.localId) { viewModel.observeEvents(tx.localId) }
        val events by eventsFlow.collectAsStateWithLifecycle(initialValue = emptyList())
        ModalBottomSheet(onDismissRequest = { selectedTx = null }) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Text("Transaction Details", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                Text(
                    text = "${NetworkType.fromCode(tx.network).shortName} • ${TransactionType.fromCode(tx.transactionType).displayName} • GHS ${amountFmt.format(tx.amount)}",
                    style = MaterialTheme.typography.titleSmall,
                    color = EmeraldPrimary,
                    fontWeight = FontWeight.SemiBold
                )
                Text("Phone / Recipient: ${tx.recipientNumber}", style = MaterialTheme.typography.bodyMedium, color = TextPrimary)
                tx.providerReference?.takeIf { it.isNotBlank() }?.let { ref ->
                    Text("Reference: $ref", style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.Medium, color = TextPrimary)
                }
                Text("Method: ${tx.processingMethod}", style = MaterialTheme.typography.bodySmall, color = TextSecondary)
                Text("Local ID: ${tx.localId}", style = MaterialTheme.typography.labelSmall, color = TextSecondary)
                tx.providerResponse?.takeIf { it.isNotBlank() }?.let { resp ->
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(10.dp),
                        color = TerminalBackground,
                        border = BorderStroke(1.dp, TerminalBorder)
                    ) {
                        Text(
                            text = resp,
                            style = MaterialTheme.typography.bodySmall,
                            color = TextPrimary,
                            modifier = Modifier.padding(10.dp)
                        )
                    }
                }
                HorizontalDivider(modifier = Modifier.padding(vertical = 6.dp))
                Text("Update Status", style = MaterialTheme.typography.titleMedium)
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    if (tx.status != TransactionStatus.FAILED.name) {
                        Button(
                            onClick = {
                                viewModel.markTransactionStatus(tx.localId, TransactionStatus.FAILED)
                                selectedTx = null
                            },
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = Color(0xFFDC2626),
                                contentColor = Color.White
                            )
                        ) {
                            Text("Mark Failed", maxLines = 1)
                        }
                    }
                    if (tx.status != TransactionStatus.CANCELLED.name) {
                        OutlinedButton(
                            onClick = {
                                viewModel.markTransactionStatus(tx.localId, TransactionStatus.CANCELLED)
                                selectedTx = null
                            },
                            modifier = Modifier.weight(1f)
                        ) {
                            Text("Mark Cancelled", maxLines = 1)
                        }
                    }
                    if (tx.status != TransactionStatus.SUCCESSFUL.name) {
                        Button(
                            onClick = {
                                viewModel.markTransactionStatus(tx.localId, TransactionStatus.SUCCESSFUL)
                                selectedTx = null
                            },
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = EmeraldPrimary,
                                contentColor = Color.White
                            )
                        ) {
                            Text("Mark Successful", maxLines = 1)
                        }
                    }
                }
                HorizontalDivider(modifier = Modifier.padding(vertical = 6.dp))
                Text("Events", style = MaterialTheme.typography.titleMedium)
                events.forEach { ev ->
                    val evTime = remember(ev.createdAt) { dateFmt.format(Date(ev.createdAt)) }
                    Text(
                        text = "• ${ev.newStatus} ($evTime): ${ev.details.orEmpty()}",
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.Medium
                    )
                }
                Spacer(modifier = Modifier.height(20.dp))
            }
        }
    }

    if (showCustomDatePicker) {
        val pickerState = rememberDateRangePickerState(
            initialSelectedStartDateMillis = filter.customStartMs,
            initialSelectedEndDateMillis = filter.customEndMs
        )
        DatePickerDialog(
            onDismissRequest = { showCustomDatePicker = false },
            confirmButton = {
                TextButton(
                    enabled = pickerState.selectedStartDateMillis != null,
                    onClick = {
                        val rawStart = pickerState.selectedStartDateMillis
                        if (rawStart != null) {
                            val rawEnd = pickerState.selectedEndDateMillis ?: rawStart
                            val localStart = utcPickerMillisToLocalDayMillis(rawStart)
                            val localEnd = utcPickerMillisToLocalDayMillis(rawEnd)
                            viewModel.updateCustomDateRange(localStart, localEnd)
                        }
                        showCustomDatePicker = false
                    }
                ) {
                    Text("Apply")
                }
            },
            dismissButton = {
                TextButton(onClick = { showCustomDatePicker = false }) {
                    Text("Cancel")
                }
            }
        ) {
            DateRangePicker(
                state = pickerState,
                title = {
                    Text(
                        text = "Select Date or Range",
                        modifier = Modifier.padding(start = 24.dp, top = 16.dp)
                    )
                },
                modifier = Modifier.height(460.dp)
            )
        }
    }
}

private fun utcPickerMillisToLocalDayMillis(utcMillis: Long): Long {
    val utcCal = Calendar.getInstance(TimeZone.getTimeZone("UTC")).apply {
        timeInMillis = utcMillis
    }
    return Calendar.getInstance().apply {
        set(Calendar.YEAR, utcCal.get(Calendar.YEAR))
        set(Calendar.MONTH, utcCal.get(Calendar.MONTH))
        set(Calendar.DAY_OF_MONTH, utcCal.get(Calendar.DAY_OF_MONTH))
        set(Calendar.HOUR_OF_DAY, 12)
        set(Calendar.MINUTE, 0)
        set(Calendar.SECOND, 0)
        set(Calendar.MILLISECOND, 0)
    }.timeInMillis
}

@Composable
private fun ActiveFilterBadge(
    label: String,
    onClear: () -> Unit
) {
    Surface(
        modifier = Modifier.clickable(onClick = onClear),
        shape = RoundedCornerShape(16.dp),
        color = EmeraldPrimaryContainer,
        border = BorderStroke(1.dp, EmeraldPrimary)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.SemiBold,
                color = OnEmeraldPrimaryContainer
            )
            Icon(
                imageVector = Icons.Outlined.Close,
                contentDescription = "Remove $label",
                modifier = Modifier.size(12.dp),
                tint = OnEmeraldPrimaryContainer
            )
        }
    }
}

@Composable
private fun NetworkSwitchPill(
    label: String,
    dotColor: Color,
    selected: Boolean,
    activeBg: Color,
    activeContent: Color,
    onClick: () -> Unit
) {
    Surface(
        modifier = Modifier.clickable(onClick = onClick),
        shape = RoundedCornerShape(16.dp),
        color = if (selected) activeBg else TerminalBackground,
        border = BorderStroke(1.dp, if (selected) activeBg else TerminalBorder)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Box(
                modifier = Modifier
                    .size(8.dp)
                    .clip(CircleShape)
                    .background(if (selected) activeContent.copy(alpha = 0.85f) else dotColor)
            )
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.SemiBold,
                color = if (selected) activeContent else TextPrimary
            )
        }
    }
}

private data class SummaryPillPalette(
    val baseBg: Color,
    val borderColor: Color,
    val titleColor: Color,
    val countColor: Color,
    val activeBg: Color,
    val activeContent: Color
)

@Composable
private fun NetworkCategorySummaryTile(
    title: String,
    amountText: String,
    countText: String,
    selected: Boolean,
    palette: SummaryPillPalette,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    Surface(
        modifier = modifier.clickable(onClick = onClick),
        shape = RoundedCornerShape(12.dp),
        color = if (selected) palette.activeBg else palette.baseBg,
        border = BorderStroke(if (selected) 2.dp else 1.dp, palette.borderColor)
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 10.dp),
            verticalArrangement = Arrangement.spacedBy(2.dp)
        ) {
            Text(
                text = title,
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.SemiBold,
                color = if (selected) palette.activeContent else palette.titleColor,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Text(
                text = amountText,
                style = MaterialTheme.typography.bodySmall,
                fontWeight = FontWeight.Bold,
                color = if (selected) palette.activeContent else Color(0xFF1A1A1A),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Text(
                text = countText,
                style = MaterialTheme.typography.labelSmall,
                fontWeight = FontWeight.SemiBold,
                color = if (selected) palette.activeContent else palette.countColor,
                maxLines = 1
            )
        }
    }
}

@Composable
private fun HistoryTransactionCard(
    tx: TransactionEntity,
    dateFmt: SimpleDateFormat,
    amountFmt: DecimalFormat,
    onClick: () -> Unit
) {
    val networkType = remember(tx.network) { NetworkType.fromCode(tx.network) }
    val txTypeName = remember(tx.transactionType) { TransactionType.fromCode(tx.transactionType).displayName }
    val txStatus = remember(tx.status) { TransactionStatus.fromCode(tx.status) }
    val formattedAmount = remember(tx.amount) { "GHS ${amountFmt.format(tx.amount)}" }
    val formattedMeta = remember(tx.createdAt, tx.providerReference) {
        buildString {
            append(dateFmt.format(Date(tx.createdAt)))
            tx.providerReference?.takeIf { it.isNotBlank() }?.let {
                append(" • Ref: ")
                append(it)
            }
        }
    }

    EasyMoMoCard(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Row(
                modifier = Modifier.weight(1f),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                NetworkBadge(networkType)
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text(
                        text = txTypeName,
                        style = MaterialTheme.typography.titleSmall,
                        fontWeight = FontWeight.SemiBold,
                        color = TextPrimary,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Text(
                        text = tx.recipientNumber,
                        style = MaterialTheme.typography.bodySmall,
                        color = TextSecondary,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
            Spacer(modifier = Modifier.width(8.dp))
            Column(
                horizontalAlignment = Alignment.End,
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Text(
                    text = formattedAmount,
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold,
                    color = EmeraldPrimary
                )
                StatusPill(txStatus)
            }
        }
        Spacer(modifier = Modifier.height(6.dp))
        Text(
            text = formattedMeta,
            style = MaterialTheme.typography.labelSmall,
            color = TextSecondary,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}
