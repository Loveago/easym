package com.easymomo.app.ui.theme

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AccessibilityNew
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

/**
 * Prominent Disclosure required by Google Play's Accessibility API policy
 * before redirecting the user to Android Accessibility Settings.
 */
@Composable
fun AccessibilityDisclosureDialog(
    onAccept: () -> Unit,
    onDecline: () -> Unit,
    declineLabel: String = "Decline",
) {
    AlertDialog(
        onDismissRequest = onDecline,
        title = {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                    imageVector = Icons.Outlined.AccessibilityNew,
                    contentDescription = null,
                    tint = EmeraldPrimary,
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "AccessibilityService API Disclosure",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                )
            }
        },
        text = {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Text(
                    text = "EasyMoMo uses Android's AccessibilityService API (EasyMoMo USSD Assistant) to help mobile money agents complete multi-step USSD transactions.",
                    style = MaterialTheme.typography.bodyMedium,
                )
                Text(
                    text = "• What it accesses: Reads active system USSD dialog prompts and enters only the verified transaction fields you initiate (customer phone number, amount, and USSD menu selections).",
                    style = MaterialTheme.typography.bodySmall,
                    color = TextSecondary,
                )
                Text(
                    text = "• PIN & data privacy: EasyMoMo NEVER reads, collects, stores, or transmits your MoMo PIN, passwords, or unrelated screen content. You always enter your PIN manually, and no Accessibility data is shared with third parties.",
                    style = MaterialTheme.typography.bodySmall,
                    color = TextSecondary,
                )
                Text(
                    text = "• Optional control: Enabling this service is optional. You can decline now or disable it anytime in Android Accessibility Settings.",
                    style = MaterialTheme.typography.bodySmall,
                    color = TextSecondary,
                )
            }
        },
        confirmButton = {
            Button(
                onClick = onAccept,
                colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary),
            ) {
                Text("Accept & Open Settings")
            }
        },
        dismissButton = {
            TextButton(onClick = onDecline) {
                Text(declineLabel)
            }
        },
    )
}
