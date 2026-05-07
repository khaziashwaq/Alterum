# Alterum — Project Structure

```
alterum/
├── app/                          # React Native app (Expo Router)
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── stream.tsx            # Main chronological stream
│   │   └── settings.tsx
│   └── _layout.tsx               # Root layout
│
├── src/
│   ├── database/
│   │   ├── provider.tsx          # DatabaseProvider (React Context)
│   │   ├── schema.ts             # RxDB schemas (Thought, etc.)
│   │   ├── migrations.ts         # Schema version migrations
│   │   └── index.ts
│   │
│   ├── services/
│   │   ├── NoteService.ts        # CRUD operations for Thoughts
│   │   ├── SyncService.ts        # iCloud/CloudKit E2EE sync
│   │   ├── TagService.ts         # Local auto-tagging (on-device NLP)
│   │   └── EncryptionService.ts  # Key management for SQLCipher
│   │
│   ├── components/
│   │   ├── stream/
│   │   │   ├── StreamScreen.tsx  # FlashList-based timeline
│   │   │   ├── ThoughtCard.tsx   # Individual thought bubble
│   │   │   └── StreamHeader.tsx
│   │   ├── capture/
│   │   │   ├── QuickCapture.tsx  # < 2s capture input
│   │   │   └── VoiceCapture.tsx  # On-device speech-to-text
│   │   └── ui/
│   │       ├── TimeMarker.tsx    # Date separators in stream
│   │       └── TagPill.tsx
│   │
│   ├── hooks/
│   │   ├── useThoughts.ts       # Reactive query subscription
│   │   ├── useCapture.ts        # Quick capture logic
│   │   └── useDatabase.ts       # DB context consumer
│   │
│   ├── types/
│   │   └── index.ts             # TypeScript interfaces
│   │
│   └── utils/
│       ├── crypto.ts            # Local encryption helpers
│       ├── location.ts          # On-device location context
│       └── constants.ts
│
├── ios/
│   ├── Alterum/
│   │   ├── AppDelegate.swift
│   │   └── Info.plist
│   ├── NativeModules/
│   │   ├── ActionButton/
│   │   │   ├── ActionButtonModule.swift      # iOS 17 Action Button handler
│   │   │   └── ActionButtonModule.m          # ObjC bridge
│   │   ├── SiriIntents/
│   │   │   ├── CaptureThoughtIntent.swift    # Siri Shortcut intent
│   │   │   ├── IntentHandler.swift
│   │   │   └── CaptureThoughtIntent.intentdefinition
│   │   └── CloudKitSync/
│   │       ├── CloudKitSyncModule.swift      # E2EE CloudKit wrapper
│   │       └── CloudKitSyncModule.m
│   └── AlterumWidget/                        # Lock screen widget
│       └── AlterumWidget.swift
│
├── package.json
├── tsconfig.json
├── app.json                      # Expo config
└── babel.config.js
```

## Architecture Principles

1. **Native ↔ RN Boundary**: Swift modules in `ios/NativeModules/` communicate
   via JSI (TurboModules) — no JSON bridge serialization overhead.
2. **Database Layer**: RxDB + Expo SQLite (JSI) with SQLCipher encryption.
   The `DatabaseProvider` wraps the entire app tree.
3. **Zero Network Calls**: No analytics, no crash reporting services,
   no external APIs. All telemetry is local or user-controlled iCloud only.
4. **Sync Model**: CRDTs via RxDB replication protocol → CloudKit private database.
   Encryption keys never leave the device keychain.
