# Security Specification: Minahtak.com

## 1. Data Invariants
1. **Admin-Only Content Mutations**: Only the verified site administrator (`request.auth.token.email == '06takmin@gmail.com' && request.auth.token.email_verified == true` or registered in `/admins/{uid}`) may create, update, or delete `travelLogs`, `cultureItems`, `careerEntries`, and `siteSettings/profile`.
2. **Draft Isolation on Public Reads**: Visitors may only `get` or `list` documents in `travelLogs`, `cultureItems`, and `careerEntries` when `resource.data.published == true`. Unpublished drafts are strictly readable only by `isAdmin()`.
3. **Strict Schema & Boundary Enforcement**: Every write requires exact field keys (`hasAll` + `hasOnly`), bounded string lengths, valid enum values (`continent`, `type`, `category`), valid hex color for `accentColor`, and bounded list sizes (`galleryImages.size() <= 6`).
4. **Immutable Ownership & Temporal Integrity**: `authorUid` and `createdAt` cannot be modified after document creation; `createdAt` and `updatedAt` must equal `request.time`.
5. **Path Variable Hardening**: Single-document operations enforce `isValidId(id)` (`^[a-zA-Z0-9_-]+$`, `<= 128` chars).
6. **Write-Once Media Assets**: `/mediaAssets/{assetId}` validates image data URLs (`<= 350KB`), restricts creation/listing/deletion to `isAdmin()`, forbids updates, and permits public `get` only by exact asset ID.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Travel Log Create**: Anonymous visitor attempts `setDoc(/travelLogs/hack1, ...)` -> `PERMISSION_DENIED`.
2. **Non-Admin Signed-In User Create**: Random signed-in Google user attempts to publish a `travelLog` -> `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: User with `email == '06takmin@gmail.com'` and `email_verified == false` attempts write -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Admin attempts create on `travelLogs` with extra ghost field `isVerified: true` -> `PERMISSION_DENIED`.
5. **Identity Spoofing (`authorUid`)**: Admin attempts create with `authorUid: "someone_else"` != `request.auth.uid` -> `PERMISSION_DENIED`.
6. **Client Timestamp Forgery**: Admin attempts create with backdated `createdAt` != `request.time` -> `PERMISSION_DENIED`.
7. **Immutable `createdAt` Mutation**: Admin attempts update changing `createdAt` -> `PERMISSION_DENIED`.
8. **Invalid Enum on `CultureItem`**: Admin attempts create with `type: "podcast"` -> `PERMISSION_DENIED`.
9. **Rating Out-of-Bounds**: Admin attempts create on `cultureItems` with `rating: 99` -> `PERMISSION_DENIED`.
10. **Oversized String / DoW Attack**: Admin attempts create with `title` exceeding `160` characters -> `PERMISSION_DENIED`.
11. **Unbounded Array Attack**: Admin attempts create on `travelLogs` with 20 items in `galleryImages` (`> 6`) -> `PERMISSION_DENIED`.
12. **Draft Leakage via List Query**: Anonymous visitor queries `/travelLogs` without `where('published', '==', true)` when drafts exist -> `PERMISSION_DENIED`.
