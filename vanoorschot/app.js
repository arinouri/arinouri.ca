(() => {
  'use strict';
  const data = window.AuthScopeData;
  if (!data) return;
  const $ = id => document.getElementById(id);
  const labels = {offered:'Offered',partial:'Partial',absent:'Not offered',depends:'Depends'};
  const element = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const methodA = $('method-a');
  const methodB = $('method-b');
  for (const method of data.methods) {
    for (const select of [methodA,methodB]) {
      const option = element('option',method.name);
      option.value = method.id;
      select.append(option);
    }
  }
  methodA.value = 'password';
  methodB.value = 'synced';
  let category = 'U';
  let selected = {criterion:'U8',side:'b'};
  const currentMethod = side => data.methods.find(m => m.id === (side === 'a' ? methodA.value : methodB.value));
  const showDetail = () => {
    const criterion = data.criteria.find(c => c.id === selected.criterion);
    const method = currentMethod(selected.side);
    const rating = data.ratings[method.id][criterion.id];
    for (const button of $('matrix-body').querySelectorAll('button')) {
      button.setAttribute('aria-pressed',String(button.dataset.criterion === selected.criterion && button.dataset.side === selected.side));
    }
    const panel = $('rating-detail');
    const methodLine = element('p',method.name+' · '+(method.id === 'password' ? 'Historical baseline' : 'Exploratory assessment'),'detail-method');
    const title = element('h3',criterion.id+' · '+criterion.name);
    const status = element('span',labels[rating.status],'rating '+rating.status);
    const dl = element('dl');
    for (const [heading,body,className] of [
      ['Original benefit',criterion.meaning,''],
      ['Reasoning',rating.reason,''],
      ['Assumption',method.scope,'detail-caveat'],
      ['Limit',rating.caveat || method.limit,'detail-caveat']
    ]) {
      dl.append(element('dt',heading),element('dd',body,className));
    }
    const references = element('p','Read: ','detail-source');
    const sourceIDs = Array.from(new Set(['quest',...rating.sources]));
    sourceIDs.forEach((id,i) => {
      const source = data.sources[id];
      const link = element('a','['+source.number+'] '+source.label);
      link.href = '#'+source.anchor;
      references.append(link);
      if (i < sourceIDs.length-1) references.append(document.createTextNode(' · '));
    });
    panel.replaceChildren(methodLine,title,status,dl,references);
  };
  const renderMatrix = () => {
    const visible = data.criteria.filter(c => category === 'all' || c.category === category);
    if (!visible.some(c => c.id === selected.criterion)) selected.criterion = visible[0].id;
    $('scope-a').textContent = currentMethod('a').scope;
    $('scope-b').textContent = currentMethod('b').scope;
    $('column-a').textContent = currentMethod('a').short;
    $('column-b').textContent = currentMethod('b').short;
    const rows = visible.map(criterion => {
      const row = element('tr');
      const heading = element('th');
      heading.scope = 'row';
      heading.append(element('span',criterion.id,'criterion-id'),document.createTextNode(criterion.name.replaceAll('-',' ')));
      row.append(heading);
      for (const side of ['a','b']) {
        const method = currentMethod(side);
        const rating = data.ratings[method.id][criterion.id];
        const cell = element('td');
        const button = element('button',undefined,'rating-button');
        button.type = 'button';
        button.dataset.criterion = criterion.id;
        button.dataset.side = side;
        button.setAttribute('aria-label',criterion.id+' '+criterion.name+', '+method.name+': '+labels[rating.status]+'. Show reasoning');
        button.append(element('span',labels[rating.status],'rating '+rating.status));
        button.addEventListener('click',() => {selected = {criterion:criterion.id,side};showDetail();});
        cell.append(button);
        row.append(cell);
      }
      return row;
    });
    $('matrix-body').replaceChildren(...rows);
    showDetail();
  };
  methodA.addEventListener('change',renderMatrix);
  methodB.addEventListener('change',renderMatrix);
  for (const radio of document.querySelectorAll('input[name="category"]')) {
    radio.addEventListener('change',() => {category = radio.value;renderMatrix();});
  }
  renderMatrix();
  $('comparison-app').hidden = false;

  const step = (title,text,message,states,active,blocked=false) => ({title,text,message,states,active,blocked});
  const registration = [
    step('The website starts registration.','Assume the person has already established the right to add a credential to this account. The website sends fresh registration options, including a challenge and its relying-party ID.','Website → browser: challenge + RP ID study.example',['A fresh challenge is issued.','Receives registration options.','No credential has been created.'],['site']),
    step('The browser checks the website’s context.','The browser mediates the request in a secure context and checks that the requested RP ID is valid for the calling origin. The RP ID is study.example; the origin here is https://study.example.','Origin: https://study.example · RP ID: study.example',['Waiting for a response.','Checks origin and RP ID scope.','Waiting for local approval.'],['browser']),
    step('The authenticator creates a key pair.','After consent and the required local verification, the authenticator creates a credential scoped to this relying party. The private key enables signing; the matching public key can be shared with the website.','Private key: held by authenticator/provider · public key: shareable',['Waiting for a response.','Mediates the local ceremony.','Creates a new per-site key pair.'],['auth']),
    step('The website receives the public credential.','The browser returns the registration response. The website checks the challenge, origin, RP context and required flags, plus attestation policy where applicable. It stores the public key and credential identifier for this account.','Browser → website: credential ID + public key + registration response',['Validates and stores the public key.','Returns registration data.','Keeps control of the private key.'],['site']),
    step('The credential is ready for a later sign-in.','Registration does not send the private key to the website. Select Sign-in to follow a new challenge. Recovery and adding another authenticator are separate account-management decisions.','Registered: public key at website · private credential at authenticator/provider',['Public key is associated with the account.','The registration ceremony is complete.','Can prove possession on a later visit.'],['site','auth'])
  ];
  const signIn = [
    step('The website sends a fresh challenge.','Assume registration has already happened. For this sign-in the website generates a new, unpredictable challenge and associates it with the request, so an old response cannot simply be replayed.','Website → browser: a new authentication challenge',['Creates a fresh sign-in challenge.','Receives an authentication request.','A study.example credential exists.'],['site']),
    step('The browser selects a credential for this RP.','The browser checks the request’s origin and RP ID and mediates access to a matching credential. A credential for study.example is not a reusable secret to type into any website.','Origin: https://study.example · RP ID: study.example',['Waiting for the assertion.','Finds an RP-scoped credential.','Credential is scoped to study.example.'],['browser']),
    step('The user authorizes use of the key.','In this configuration a local fingerprint, face check or PIN verifies the user before the authenticator signs. The website does not receive the biometric sample or PIN. User presence and user verification are distinct WebAuthn flags.','Local verification → permission to use this credential',['Does not receive your local PIN.','Mediates the verification prompt.','Checks the local user verification.'],['auth']),
    step('The authenticator signs the response.','The private key signs authenticator data together with a hash of the client data. The client data includes the challenge and origin; the authenticator data carries the RP ID hash and flags. This is not just a signature on a bare challenge.','Signature input: authenticatorData || SHA-256(clientDataJSON)',['Has the matching public key.','Returns client data and assertion.','Signs with the private key.'],['auth','browser']),
    step('The website verifies the assertion.','The server checks the expected challenge, origin, RP ID hash, required presence and verification flags, credential association and signature, along with other checks required by its policy and the specification. A valid signature alone is not the whole verification procedure.','Checks: challenge + origin + RP context + flags + signature',['Checks the returned assertion.','Passes back the assertion.','The private key stays out of the response.'],['site']),
    step('This modeled sign-in is accepted.','The assertion satisfies this model’s checks. A real website would now manage an authenticated session, which needs its own security controls. Passkeys do not make session theft or weak recovery paths disappear.','Result: accepted in this conceptual model',['May create an authenticated session.','Ceremony complete.','No private key sent to the website.'],['site'])
  ];
  const wrongOrigin = [
    step('A different website asks for the real site’s credential.','Imagine a lookalike page at https://study-login.example asking the browser for a credential with RP ID study.example. Visual similarity does not make those domains equivalent.','Calling origin: https://study-login.example · requested RP: study.example',['A different website makes a request.','Receives an unrelated RP ID.','Only the legitimate RP credential exists.'],['site']),
    step('The browser rejects the RP ID mismatch.','The requested RP ID is not valid for this origin, so the browser rejects the request before the authenticator signs. A different website using its own valid RP ID would instead need a credential for that different RP.','Result: blocked before signing · no legitimate-site assertion',['Does not receive a legitimate-site assertion.','Rejects the RP ID mismatch.','Does not sign this request.'],['browser'],true),
    step('The boundary holds; the wider account still matters.','This illustrates RP scoping in a correctly implemented ceremony. It does not model a compromised browser, malicious code at the legitimate site, stolen sessions, password fallback or account-recovery deception.','Scope: RP binding, not a simulation of every phishing attack',['No legitimate-site sign-in occurs.','Enforces the credential boundary.','No private credential disclosed.'],['browser','auth'],true)
  ];
  let currentStep = 0;
  const mode = () => document.querySelector('input[name="ceremony"]:checked').value;
  const steps = () => mode() === 'register' ? registration : ($('demo-origin').value === 'wrong' ? wrongOrigin : signIn);
  const renderStep = () => {
    const list = steps();
    currentStep = Math.min(currentStep,list.length-1);
    const current = list[currentStep];
    const synced = $('key-storage').value === 'synced';
    $('origin-label').hidden = mode() !== 'signin';
    $('auth-name').textContent = synced ? 'Synced credential' : 'Device-bound credential';
    for (const [i,id] of ['site','browser','auth'].entries()) {
      const actor = $('actor-'+id);
      actor.classList.toggle('is-active',current.active.includes(id));
      actor.classList.toggle('is-blocked',current.blocked && id === 'browser');
      $(id === 'auth' ? 'auth-state' : id+'-state').textContent = current.states[i];
    }
    $('actor-site').querySelector('strong').textContent = mode() === 'signin' && $('demo-origin').value === 'wrong' ? 'study-login.example' : 'study.example';
    $('step-count').textContent = (mode() === 'register' ? 'Registration' : 'Sign-in')+' · Step '+(currentStep+1)+' of '+list.length;
    $('step-title').textContent = current.title;
    let description = current.text;
    if (mode() === 'register' && currentStep === 2) {
      description += synced ? ' In the synced configuration, protected copies may be distributed to other devices by the provider.' : ' In the device-bound configuration modeled here, the private key is not exported from this authenticator.';
    }
    if (mode() === 'register' && currentStep === 4) {
      description += synced ? ' Sync may help after losing one device, subject to provider access and recovery.' : ' Losing the only device removes this credential; a spare enrollment would be a different configuration.';
    }
    $('step-description').textContent = description;
    $('step-message').textContent = current.message;
    $('previous-step').disabled = currentStep === 0;
    $('next-step').disabled = currentStep === list.length-1;
    $('next-step').textContent = currentStep === list.length-1 ? 'Complete' : 'Next step →';
    $('step-dots').replaceChildren(...list.map((_,i) => element('span',undefined,i === currentStep ? 'is-current' : '')));
  };
  $('next-step').addEventListener('click',() => {if(currentStep < steps().length-1) currentStep++;renderStep();});
  $('previous-step').addEventListener('click',() => {if(currentStep > 0) currentStep--;renderStep();});
  $('reset-demo').addEventListener('click',() => {currentStep=0;renderStep();});
  for (const control of [...document.querySelectorAll('input[name="ceremony"]'),$('key-storage'),$('demo-origin')]) {
    control.addEventListener('change',() => {currentStep=0;renderStep();});
  }
  renderStep();
  $('walkthrough-app').hidden = false;
})();
