package com.wargakita.fsw

/**
 * Satu-satunya identitas notifikasi pembaruan APK.
 * Semua status (tersedia, mengunduh, siap, gagal) memakai ID/channel ini
 * agar Android memperbaruinya in-place, bukan menumpuk kartu baru.
 */
internal object ApkUpdateNotification {
    const val CHANNEL_ID = "wargakita_updates"
    const val NOTIFICATION_ID = 9001
    const val LEGACY_NOTIFICATION_ID = 9100
}
