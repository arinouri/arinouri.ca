/* The 2012 criterion names are retained. New judgments are explicitly exploratory.
   Source references support the reasoning, not a claim that a source assigned our rating. */
(() => {
  'use strict';
  const sources = {
    quest: {number: 1, label: '2012 framework, §§II–III', anchor: 'ref-quest'},
    comparison: {number: 3, label: 'Büttner & Gruschka, 2025', anchor: 'ref-comparison'},
    webauthn: {number: 4, label: 'WebAuthn Level 3', anchor: 'ref-webauthn'},
    nist: {number: 5, label: 'NIST SP 800-63B-4', anchor: 'ref-nist'},
    fido: {number: 6, label: 'FIDO Alliance passkey overview', anchor: 'ref-fido'},
    deployment: {number: 7, label: 'Lassak et al., 2024', anchor: 'ref-deployment'},
    downgrade: {number: 8, label: 'Ulqinaku et al., 2021', anchor: 'ref-downgrade'},
    wcag: {number: 9, label: 'WCAG accessible authentication', anchor: 'ref-wcag'},
    totp: {number: 17, label: 'RFC 6238', anchor: 'ref-totp'}
  };
  const criteria = [
    ['U1','Memorywise-Effortless','No remembered secret; one secret across accounts is only quasi-offered.'],
    ['U2','Scalable-for-Users','Little additional user burden as the number of accounts grows.'],
    ['U3','Nothing-to-Carry','No additional physical object; an already-carried phone is only quasi-offered.'],
    ['U4','Physically-Effortless','No typing or comparable effort beyond a simple action.'],
    ['U5','Easy-to-Learn','People can learn the authentication process easily.'],
    ['U6','Efficient-to-Use','Routine authentication takes little user time.'],
    ['U7','Infrequent-Errors','The authentication task succeeds reliably for users.'],
    ['U8','Easy-Recovery-from-Loss','Lost credentials or authenticators can be replaced conveniently.'],
    ['D1','Accessible','Physical accessibility for people who can use passwords.'],
    ['D2','Negligible-Cost-per-User','Little additional cost for each user.'],
    ['D3','Server-Compatible','Works with an existing text-password server without changes.'],
    ['D4','Browser-Compatible','Works in a standards-compliant browser without an add-on.'],
    ['D5','Mature','Has substantial practical experience and deployment.'],
    ['D6','Non-Proprietary','An open design others can implement.'],
    ['S1','Resilient-to-Physical-Observation','Observing use does not enable impersonation.'],
    ['S2','Resilient-to-Targeted-Impersonation','Personal information does not enable a targeted guess.'],
    ['S3','Resilient-to-Throttled-Guessing','Resists guesses against a rate-limited online verifier.'],
    ['S4','Resilient-to-Unthrottled-Guessing','Resists very large numbers of guesses without throttling.'],
    ['S5','Resilient-to-Internal-Observation','Resists credential capture inside a device or on a communication path.'],
    ['S6','Resilient-to-Leaks-from-Other-Verifiers','A credential leak at one verifier does not compromise another.'],
    ['S7','Resilient-to-Phishing','An impersonating website cannot obtain a usable credential.'],
    ['S8','Resilient-to-Theft','Possession of a stolen authenticator is insufficient for sign-in.'],
    ['S9','No-Trusted-Third-Party','No additional security-critical third party beyond user and verifier.'],
    ['S10','Requiring-Explicit-Consent','Authentication requires the user’s deliberate involvement.'],
    ['S11','Unlinkable','Authentication information alone does not link accounts across verifiers.']
  ].map(([id,name,meaning]) => ({id,name,meaning,category:id[0]}));
  const methods = [
    {id:'password',name:'Traditional passwords',short:'Passwords',scope:'Historical 2012 legacy-password baseline, including the possibility of weak or reused passwords. Not a model of every modern password policy.',limit:'These are the paper’s historical baseline judgments, not a fresh measurement of users or websites in 2026.'},
    {id:'manager',name:'Password manager',short:'Password manager',scope:'A synced password vault with unique generated website passwords, one master secret and integrated browser autofill. No product is being rated.',limit:'Vault protection, browser integration and recovery vary by product. Endpoint and vault compromise remain in scope for a complete system evaluation.'},
    {id:'totp',name:'Passwords + TOTP',short:'Password + TOTP',scope:'A remembered website password plus a separate phone app with a unique TOTP seed per site; short-lived codes and rate limiting. No password-only fallback in this column.',limit:'Seed backup, factor co-location and recovery policies can change the assessment. A second factor does not automatically make the full account phishing-resistant.'},
    {id:'synced',name:'Synced passkeys',short:'Synced passkeys',scope:'Per-site public-key credentials, required local user verification, encrypted provider synchronization, and an already-owned device. No identifying attestation.',limit:'Provider recovery and synchronization are additional trust boundaries. Compatibility and real task performance depend on the selected platform and provider.'},
    {id:'platform',name:'Device-bound passkeys',short:'Device-bound platform',scope:'One non-exportable, hardware-protected platform credential on an existing computer, required user verification, no sync or spare enrollment. No identifying attestation.',limit:'A device-bound credential need not use hardware in every implementation; this column explicitly assumes it does. Losing the only authenticator requires a separate recovery path.'},
    {id:'securitykey',name:'FIDO2 hardware security keys',short:'FIDO2 security key',scope:'One portable, hardware-protected FIDO2 key with a PIN or biometric user verification, separate per-site credentials, no spare or identifying attestation.',limit:'This is a device-bound passkey on a roaming authenticator, not a disjoint passkey family. Hardware interfaces, capacity and recovery arrangements vary.'}
  ];
  const ratings = {};
  const put = (method, rows) => {
    if (rows.length !== criteria.length) throw new Error('Expected 25 ratings for '+method);
    ratings[method] = Object.fromEntries(rows.map((row,i) => [criteria[i].id,{status:row[0],reason:row[1],sources:row[2],caveat:row[3]||''}]));
  };
  // Historical scores from the original paper; explanations below are paraphrases.
  put('password',[
    ['absent','Each website can require a secret that the user must remember.',['quest']],
    ['absent','Distinct secrets become harder to manage as accounts accumulate. Reuse reduces effort by introducing a security problem.',['quest']],
    ['offered','The baseline requires no separate object to carry.',['quest']],
    ['absent','The user normally types a password.',['quest']],
    ['offered','The paper treats the familiar text-password task as easy to learn.',['quest']],
    ['offered','The paper gives the baseline this benefit for routine entry.',['quest']],
    ['partial','The baseline only quasi-offers this benefit: entry and memory errors still occur.',['quest']],
    ['offered','The baseline credits established password-reset procedures.',['quest'],'This benefit measures convenience, not resistance to takeover through reset.'],
    ['offered','Passwords establish the original physical-accessibility reference point.',['quest'],'This is not a claim that every password interface meets modern accessibility guidance.'],
    ['offered','No dedicated authenticator purchase is needed.',['quest']],
    ['offered','The baseline is the password server that this criterion takes as its reference.',['quest']],
    ['offered','Ordinary browser forms support the mechanism without an add-on.',['quest']],
    ['offered','Text passwords were already widely established in the paper’s setting.',['quest']],
    ['offered','The basic mechanism is not an exclusive proprietary design.',['quest']],
    ['absent','Watching entry can reveal a reusable secret.',['quest']],
    ['partial','The paper quasi-credits this benefit: personal knowledge helps with some passwords but not all.',['quest']],
    ['absent','Common or predictable passwords can be found within a limited online guess budget.',['quest']],
    ['absent','A captured password verifier can permit extensive offline guessing of weak secrets.',['quest']],
    ['absent','An observer inside the entry device can capture a reusable password.',['quest']],
    ['absent','A password reused elsewhere exposes another account when one site leaks it.',['quest']],
    ['absent','A fake website can collect a reusable password.',['quest']],
    ['offered','A memorized password has no separate physical token to steal.',['quest'],'This narrow benefit does not mean that devices or accounts cannot be stolen.'],
    ['offered','The basic direct password exchange needs no extra authentication provider.',['quest']],
    ['offered','The user explicitly enters a secret to authenticate.',['quest']],
    ['offered','The original baseline grants this benefit.',['quest'],'The framework ignores shared usernames and other side channels. Reused password values can still provide a correlation signal; do not read this historical rating as an absolute privacy guarantee.']
  ]);
  put('manager',[
    ['partial','One master secret replaces many remembered website passwords, but still has to be remembered.',['quest']],
    ['offered','The vault stores and fills a distinct generated secret for each account.',['quest']],
    ['offered','The specified manager runs on the computer already being used, without a separate carried authenticator.',['quest']],
    ['partial','Autofill reduces typing, but vault unlock can require a master password or PIN.',['quest']],
    ['depends','Learning vault setup, unlock and autofill needs a product-specific usability evaluation.',['quest','wcag']],
    ['depends','Autofill can shorten entry; actual task time also includes unlock, account selection and failures. No timing study is supplied here.',['quest']],
    ['depends','Generated secrets avoid recall mistakes, but detection and filling failures require measurement in a defined browser and website set.',['quest']],
    ['partial','An accessible synced vault can restore passwords after one device is lost. Losing the master secret or provider account is a different scenario.',['quest','nist']],
    ['depends','Compatibility with assistive technology and the physical unlock task must be evaluated for a particular implementation.',['quest','wcag']],
    ['depends','An integrated manager may have no additional user fee. Pricing and required hardware depend on the chosen product.',['quest']],
    ['offered','The website continues to receive a password through its existing password interface.',['quest']],
    ['partial','An integrated browser manager works without an add-on in that browser; the same vault is not necessarily available in every browser or on a new machine.',['quest']],
    ['offered','Password management has substantial deployment history, including schemes considered in the 2012 paper.',['quest']],
    ['partial','The password mechanism is open, but vault formats and synchronization protocols need not be. No particular product is specified.',['quest']],
    ['partial','Autofill hides the website secret from ordinary observation, while an observed master secret may still expose the vault.',['quest']],
    ['offered','A sufficiently random generated password is unrelated to public personal information.',['quest','nist']],
    ['offered','Long, random, unique website passwords resist a small online guess budget.',['quest','nist']],
    ['partial','High-entropy generated passwords resist offline guessing; the complete system also depends on master-secret strength and vault key derivation.',['quest','nist']],
    ['absent','The manager ultimately supplies a reusable website secret. Malware observing that endpoint can capture it.',['quest']],
    ['offered','Distinct generated passwords prevent one website’s password leak from being reused at another.',['quest']],
    ['partial','Origin-aware autofill can withhold a password on the wrong domain, but manual copying or overriding that decision can still disclose the secret.',['quest','nist']],
    ['partial','A locked encrypted vault needs an unlock secret, but an already-unlocked stolen device presents a different case.',['quest','nist']],
    ['depends','Encrypted sync still has availability, recovery and software-update trust assumptions. This cannot be settled without specifying the provider’s architecture.',['quest','comparison']],
    ['partial','Website autofill and submission behavior varies. Some actions are deliberate, while an unlocked vault may fill without a fresh confirmation.',['quest']],
    ['offered','Independent random website passwords do not themselves provide a shared cross-site account identifier.',['quest'],'Shared usernames, tracking and the sync provider’s metadata are outside this authenticator-level benefit.']
  ]);
  put('totp',[
    ['absent','The website password still has to be remembered.',['quest','totp']],
    ['absent','Remembered passwords and a growing list of TOTP entries continue to impose account-management effort.',['quest','totp']],
    ['partial','The separate authenticator is an already-carried phone, the original criterion’s quasi-offered case.',['quest']],
    ['absent','The user types a password and a short-lived code in the specified flow.',['quest','totp']],
    ['depends','App enrollment, choosing the correct entry and understanding expiry require task-based usability evidence.',['quest','totp']],
    ['depends','Switching to the app and entering a code adds steps. How long these take depends on the interface and user.',['quest','totp']],
    ['depends','Expiry, clock differences, transcription and account selection can cause failures. Their frequency is not measured here.',['totp']],
    ['depends','Recovery depends on seed backup, spare factors and the website’s recovery policy, none of which is inherent in TOTP.',['totp','nist']],
    ['depends','The complete task includes using the phone app and transferring a code; physical accessibility cannot be inferred from the algorithm.',['quest','wcag']],
    ['offered','The scoped configuration uses an existing phone and a software authenticator, with no dedicated token purchase.',['quest','totp']],
    ['absent','The server must enroll a seed and verify codes as well as passwords. It is no longer an unchanged password server.',['quest','totp']],
    ['offered','A standard web form accepts the code; the separate phone app is not a browser add-on.',['quest','totp']],
    ['offered','TOTP is a long-established standardized mechanism, specified in RFC 6238 in 2011.',['totp']],
    ['offered','The algorithm is published in an open RFC and is not tied to one app provider.',['totp']],
    ['partial','An observed code soon expires, but a current code can still be captured and used within an acceptance window.',['totp','nist']],
    ['offered','A random TOTP seed adds a factor that is not derived from personal information, even if the password is guessable.',['totp']],
    ['offered','A short online guess budget must overcome the rate-limited code check as well as the password.',['totp','nist']],
    ['depends','TOTP security relies on a short acceptance window and rate limiting. Its short code alone is not designed to resist unlimited online guesses. Offline seed exposure is a different attack.',['totp','nist']],
    ['absent','An internal observer on the login device can capture the entered password and a still-valid code, even if the separate phone’s seed remains secret.',['totp','nist']],
    ['offered','With independent seeds and TOTP required at both sites, one verifier’s credentials do not supply the second site’s TOTP factor.',['totp'],'A reused password may still expose sites where that factor is absent or bypassed.'],
    ['partial','A captured code is short-lived, but a fake site can still relay it while valid. This is not phishing-resistant authentication in the modern NIST sense.',['quest','totp','nist'],'The original S7 discussion excludes sophisticated real-time relaying; that narrower scope should not be confused with modern phishing resistance.'],
    ['partial','The website password remains a separate factor if the phone is stolen, but factor co-location or an unlocked device can change that assumption.',['totp','nist']],
    ['offered','The scoped local code generator and verifier share a seed without requiring an external authentication provider.',['totp']],
    ['offered','The user deliberately enters both factors in this flow.',['quest','totp']],
    ['partial','Independent seeds and changing codes avoid a stable TOTP identifier, but a reused password can still correlate accounts between colluding verifiers.',['quest','totp'],'This is an exploratory whole-method judgment, not a statement that all TOTP accounts are linkable.']
  ]);
  const passkeyReasons = {
    U1:['partial','No website password is memorized. A local PIN or device passcode can still be a remembered fallback to biometrics.',['webauthn','comparison']],
    U2:['offered','The authenticator manages separate site credentials rather than asking the user to memorize a new secret at each site.',['webauthn','comparison']],
    U3:['offered','The platform authenticator is on the computer already used for sign-in; no separate carried object is required in this configuration.',['quest','webauthn']],
    U4:['partial','A biometric gesture can be simple, but PIN fallback and account selection can still require typing or extra interaction.',['webauthn','comparison']],
    U5:['depends','Key concepts, provider prompts and account selection require a defined interface and user study before ease of learning can be established.',['webauthn','deployment']],
    U6:['depends','A short local sign-in path is possible. Actual completion time depends on prompts, verification and device availability; this page supplies no timing measurements.',['webauthn','deployment']],
    U7:['depends','Protocol correctness does not establish user task success. Enrollment, device choice and recovery errors need empirical investigation.',['webauthn','deployment']],
    U8:['absent','With only one device-bound credential and no spare, losing that authenticator removes this sign-in path. Recovery must come from a separately designed mechanism.',['comparison','nist']],
    D1:['depends','Required local verification and hardware interaction must be tested with the intended users and assistive technology. Accessibility is not proved by using public-key cryptography.',['quest','wcag']],
    D2:['offered','This configuration reuses an already-owned computer and its authenticator; no dedicated token is purchased.',['quest','comparison']],
    D3:['absent','The server must register public keys and verify WebAuthn ceremonies. That changes an existing password-only server, so the original D3 is not offered.',['quest','webauthn','comparison'],'The 2025 paper adapts D3 to implementation cost; this page deliberately preserves the original definition.'],
    D4:['partial','WebAuthn is a standard browser API without an extension. Support for the chosen authenticator, transport and credential provider still depends on the browser and platform.',['webauthn','comparison']],
    D5:['offered','FIDO2 and WebAuthn have years of standards and practical deployment. This does not imply uniform implementation quality.',['webauthn','fido']],
    D6:['offered','The authentication protocol is standardized and publicly specified. This judgment does not require the chosen device or provider software to be open source.',['webauthn','fido']],
    S1:['offered','Watching a ceremony does not reveal the private key or a reusable website secret. Observing a PIN alone is insufficient without access to the authenticator.',['webauthn','nist']],
    S2:['offered','A generated cryptographic credential is not derived from biographical details. Local verification is still required.',['webauthn','nist']],
    S3:['offered','The verifier checks proof made with a high-entropy private key rather than accepting a guessed short secret.',['webauthn','nist']],
    S4:['offered','Under standard cryptographic assumptions, public keys and captured assertions do not permit a practical exhaustive private-key search.',['webauthn','nist'],'Short local PINs require separate retry protections; this is not a claim of mathematically unbreakable authentication.'],
    S5:['partial','A non-exportable hardware key prevents simple private-key extraction and captured assertions cannot be replayed for a fresh challenge. Malware can still target the local ceremony or session.',['webauthn','nist'],'This is not a guarantee against an actively compromised client; hardware protection does not secure every component.'],
    S6:['offered','Each relying party gets a separate key pair. A public-key record leaked by one site does not supply another site’s private credential.',['webauthn']],
    S7:['offered','The browser scopes the credential to an RP ID, and the server validates the expected origin and RP context. A lookalike domain cannot obtain the legitimate site’s assertion in a correct flow.',['webauthn','nist'],'Password fallback, recovery deception, malicious browser code and session theft need separate analysis.'],
    S8:['offered','The scoped authenticator requires user verification and limits PIN retries. Stealing the physical device alone does not satisfy that requirement.',['webauthn','nist'],'An unlocked device, implementation weakness or compromised recovery process changes the threat model.'],
    S9:['offered','This non-synced configuration has no additional online credential provider. Baseline trust in the local browser, OS and authenticator is still assumed.',['quest','comparison']],
    S10:['offered','The scoped ceremony requires deliberate local presence and verification rather than silently authenticating a visitor.',['webauthn']],
    S11:['offered','Separate per-RP keys and no identifying attestation avoid an authenticator-level cross-site identifier in this configuration.',['webauthn'],'This excludes shared usernames, network metadata, device fingerprinting and provider-side knowledge.']
  };
  const passkeyRows = (overrides) => criteria.map(c => overrides[c.id] || passkeyReasons[c.id]);
  put('platform',passkeyRows({}));
  put('synced',passkeyRows({
    U3:['offered','This comparison assumes sign-in on an already-owned computer with the synced credential available locally, so there is no separate object to carry.',['quest','comparison'],'A phone-assisted cross-device flow would only quasi-offer the original Nothing-to-Carry benefit.'],
    U8:['partial','Another enrolled device or restored provider vault can preserve access after one device is lost. Loss of the provider account or every recovery factor is not solved by sync alone.',['comparison','nist']],
    D2:['depends','Existing devices can avoid a hardware purchase, but provider fees and required equipment are product-specific.',['comparison']],
    S5:['partial','The website receives assertions, not the private key, which limits simple credential interception. Endpoint access, vault compromise and sync recovery introduce additional observation paths.',['webauthn','comparison','nist'],'Encrypted sync is an explicit assumption, not an audit of a provider or protection against all endpoint malware.'],
    S8:['partial','Local user verification protects use on a stolen device, but access also depends on sync enrollment and provider recovery controls. Those controls need their own assessment.',['comparison','nist']],
    S9:['absent','A sync provider becomes an additional security- and availability-critical participant. Encryption reduces some risks but does not remove recovery and distribution trust.',['comparison','nist']],
    S11:['offered','Distinct site credentials and no identifying attestation avoid a common RP-visible authenticator identifier.',['webauthn'],'The sync provider may know more about the user’s vault; this benefit is scoped to cross-verifier authentication data.']
  }));
  put('securitykey',passkeyRows({
    U1:['partial','One key PIN can serve many sites, but the user may still need to remember it. A biometric key does not remove all PIN fallback assumptions.',['webauthn','comparison']],
    U2:['partial','The key stores or derives site credentials without new memorized website secrets, but discoverable-credential storage capacity can constrain scaling.',['webauthn','comparison']],
    U3:['absent','This method explicitly requires carrying a separate physical security key.',['quest','comparison']],
    U4:['partial','Inserting or presenting the key, touching it and possibly entering its PIN require more interaction than a single universal gesture.',['webauthn','comparison']],
    D2:['absent','A dedicated security key has a purchase cost; spare keys would add cost as well. No particular price is assumed.',['quest','comparison']],
    D4:['partial','WebAuthn avoids a browser add-on, but USB, NFC or other transport availability and the host platform determine whether this key works on a given machine.',['webauthn']],
    S8:['offered','The chosen key requires its own user verification and PIN retry protection, so physical possession alone is insufficient. A presence-only second-factor key would be a different configuration.',['webauthn','nist']]
  }));
  window.AuthScopeData = {sources,criteria,methods,ratings};
})();
