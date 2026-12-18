# Security Specification — Minh Đức tư lập (明德私立中学)

## 1. Data Invariants
1. **Sole Admin Authority**: Only a Google-authenticated, email-verified user with `request.auth.token.email == 'yui300910@gmail.com'` can modify `/settings/{settingId}`, `/classes/{classId}`, `/posts/{postId}`, `/missions/{missionId}`, or edit/delete other players' profiles, seats, transactions, and submissions.
2. **Unlimited Multi-Character Ownership**: Any email-verified Google user can create an unlimited number of character profiles in `/profiles/{profileId}` with `ownerUid == request.auth.uid`, and can update or delete their own characters.
3. **20-Seat Classroom Integrity**: Each class has seats `seatNumber` strictly between `1` and `20`. A seat doc `/classes/{classId}/seats/{seatId}` can only be overwritten if it is currently vacant (create), owned by the same `request.auth.uid`, or updated by the admin.
4. **PII Isolation**: User email addresses are stored only in `/users/{userId}` (readable strictly by owner or admin). Public `/profiles` records contain only `ownerUid` and a non-email `ownerLabel`.
5. **Currency Self-Update Bound**: Owners can self-update their character's `balance` (non-negative, reasonable bound) and append a matching entry in `/transactions/{txId}` with `ownerUid == request.auth.uid` and `actorUid == request.auth.uid`.
6. **Strict Schema & ID Guards**: Every single-doc path parameter enforces `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars). Every string enforces `.size()` limits, and every create/update checks allowed keys.

## 2. Adversarial Test Matrix ("Dirty Dozen")
1. **Email Spoof Attack**: Token has `email: 'yui300910@gmail.com'` with `email_verified: false` -> DENIED on `/settings/school` write.
2. **Non-Admin Settings Tamper**: Regular player tries to update `/settings/school` (cover/rules/name) -> DENIED.
3. **Shadow Field Injection on Profile**: Creating a profile with undeclared field `isAdmin: true` -> DENIED by `hasOnly`.
4. **Owner Spoofing on Profile Create**: Player A sets `ownerUid: playerB` -> DENIED.
5. **Cross-User Profile Edit**: Player A tries to edit Player B's character -> DENIED.
6. **Seat Out-of-Range**: Attempting to claim `seatNumber: 21` or `0` in a 20-seat class -> DENIED.
7. **Seat Stealing**: Player A tries to overwrite Player B's occupied seat doc -> DENIED.
8. **PII Read Leak**: Player A tries to read `/users/{playerB}` -> DENIED.
9. **Unauthorized Wall Post**: Regular player tries to create a post in `/posts` -> DENIED.
10. **Unauthorized Mission Creation**: Regular player tries to create a mission in `/missions` -> DENIED.
11. **ID Poisoning**: Creating a document with a 500-char ID or invalid characters -> DENIED by `isValidId`.
12. **Negative Balance Poisoning**: Setting character `balance: -9999` -> DENIED by validation helper.
