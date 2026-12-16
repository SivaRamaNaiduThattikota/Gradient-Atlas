// Shared data and helpers for the GenAI lessons (Parts 15-19).
// GUIDE is a made-up help guide for an imaginary expense app, "Tally". Every lesson searches it.
// QS are questions about it, each in the guide's own words and in a user's everyday words,
// with the section that answers it.
window.GENAI = (() => {
  const GUIDE = [
    ['Getting started', 'Signing in', 'Open the Tally app and enter your work email. Tally sends a one-time code to that address. Type the code within ten minutes to sign in. If the code expires, request a new one from the sign-in screen.'],
    ['Getting started', 'Setting up your profile', 'Your profile holds your name, department and manager. Tally uses the manager field to route every report for approval, so check it first. You can also choose a default currency for new expenses.'],
    ['Receipts', 'Capturing a receipt', 'Tap the camera button and photograph the receipt on a flat, dark surface. Tally reads the merchant, date and amount from the image. Check the three fields before you save the expense.'],
    ['Receipts', 'Fixing a blurry scan', 'If the amount is missing or wrong, the scan was probably blurry. Retake the photo in good light and hold the phone steady. You can also type the amount yourself and attach the original image.'],
    ['Expense reports', 'Creating a report', 'A report groups expenses for one trip or one month. Choose New report, give it a title and add expenses from your list. An expense can belong to only one report.'],
    ['Expense reports', 'Adding mileage', 'To claim distance driven in your own car, add a mileage expense. Enter the start and end addresses and Tally calculates the distance. The rate per kilometre comes from your company policy.'],
    ['Expense reports', 'Submitting for approval', 'When a report is complete, choose Submit. Tally checks every expense against policy and sends the report to your manager. You can see its status on the report page.'],
    ['Approvals', 'Approving as a manager', 'Reports from your team appear in the Approvals tab. Open a report, review each expense and choose Approve. Approved reports go to finance for payment.'],
    ['Approvals', 'Sending a report back', 'If an expense needs a change, choose Return instead of Approve and write a short reason. The employee gets a notification and can edit the report and submit it again.'],
    ['Payments', 'When you get paid', 'Finance pays approved reports in the next weekly payment run, every Thursday. The money reaches your bank account one to three working days later.'],
    ['Payments', 'Changing your bank account', 'Bank details are kept in the Payments section of your profile. Enter the new account number and confirm it with the one-time code. Payments already in progress still go to the old account.'],
    ['Policies', 'Spending limits', 'Each expense category has a limit per item. Meals are limited to 40 euros per person and hotels to 180 euros per night. Expenses over a limit need a written reason.'],
    ['Policies', 'Per diem rates', 'On trips of more than one day you can claim a fixed daily allowance instead of individual meal receipts. The rate depends on the country you travel to and is shown when you add a per diem expense.'],
    ['Corporate card', 'Linking your card', 'Company cards are linked by your administrator. Once linked, card transactions appear in Tally automatically within a day, ready to be added to a report.'],
    ['Corporate card', 'Disputing a charge', 'If a card transaction is not yours, open it and choose Dispute. Tally pauses the transaction and informs the card team, who contact the bank.'],
    ['Administration', 'Adding a new employee', 'Administrators add people under Settings, then Users. Enter the email, department and manager. The new user receives an invitation and signs in with a one-time code.'],
    ['Administration', 'Exporting to accounting', 'Finance can export approved expenses as a file for the accounting system. Choose Export, pick a date range and download the CSV file.'],
    ['Troubleshooting', 'Sync errors', 'Tally saves your work on the phone and uploads it when there is a connection. If a sync error appears, check your internet connection and pull down on the list to try again.'],
  ];
  // [question in the guide's words, question in a user's words, index of the section that answers it]
  const QS = [
    ['How do I submit a report for approval?', 'how do i send my expenses to my boss', 6],
    ['How do I fix a blurry receipt scan?', 'the photo of my receipt is fuzzy what now', 3],
    ['How do I add mileage to a report?', 'can i claim the km i drove', 5],
    ['When do I get paid for approved reports?', 'when does the money hit my account', 9],
    ['How do I change my bank account?', 'new bank where do i update it', 10],
    ['What are the spending limits?', 'how much can i spend on dinner', 11],
    ['How do I approve a report as a manager?', 'my team sent me stuff to ok', 7],
    ['How do I send a report back?', 'reject an expense claim', 8],
    ['How do I link my corporate card?', 'connect the company credit card', 13],
    ['How do I dispute a charge on my card?', 'there is a payment i do not recognise', 14],
    ['How do I add a new employee?', 'onboard someone who just joined', 15],
    ['How do I export expenses to accounting?', 'get the data into our books', 16],
    ['What does a sync error mean?', 'app says it cannot upload', 17],
    ['How do I capture a receipt?', 'take a picture of a till slip', 2],
    ['How do I sign in to Tally?', 'cant log in', 0],
    ['What are per diem rates?', 'daily allowance when travelling', 12],
  ];
  // A small "background" text standing in for the huge text an embedding model learns from:
  // everyday words and the guide's words used together, so co-occurrence can link them.
  const BACKGROUND = [
    'Your boss is your manager. Send your expenses to your boss means submit the report to your manager for approval.',
    'A fuzzy or blurry photo of a receipt is a bad scan. Retake the photo.',
    'The km or kilometres you drove are mileage. Claim the distance you drove as mileage.',
    'When the money hits your account you get paid. The payment reaches your bank account.',
    'A new bank means new bank details. Update the bank account in your profile.',
    'How much you can spend on dinner is the spending limit for a meal.',
    'To ok a report your team sent is to approve it as a manager.',
    'To reject an expense claim is to send the report back, to return it.',
    'The company credit card is the corporate card. Connect it means link the card.',
    'A payment you do not recognise is a charge you dispute.',
    'To onboard someone who just joined is to add a new employee or user.',
    'Get the data into our books means export the expenses to accounting.',
    'The app cannot upload when there is a sync error and no connection.',
    'A till slip is a receipt. Take a picture of it to capture the receipt.',
    'If you cant log in you cannot sign in. Request a new code.',
    'A daily allowance when travelling is the per diem rate for a trip.',
  ];
  const text = i => `${GUIDE[i][1]}. ${GUIDE[i][2]}`;
  // scikit-learn's default tokenizer: lowercase, words of two or more letters or digits
  const words = s => (s.toLowerCase().match(/\b\w\w+\b/g) || []);
  // TfidfVectorizer() with its defaults, row by row: smooth idf, l2-normalised rows, sorted vocabulary
  function tfidf(docs) {
    const toks = docs.map(words), vocab = [...new Set(toks.flat())].sort(), idx = new Map(vocab.map((w, i) => [w, i])), n = docs.length;
    const df = Array(vocab.length).fill(0); toks.forEach(t => new Set(t).forEach(w => df[idx.get(w)]++));
    const idf = df.map(d => Math.log((n + 1) / (d + 1)) + 1);
    const vec = t => { const c = new Map(); t.forEach(w => { if (idx.has(w)) { const j = idx.get(w); c.set(j, (c.get(j) || 0) + 1); } }); const cols = [...c.keys()].sort((a, b) => a - b), vals = cols.map(j => c.get(j) * idf[j]); let s = 0; for (const v of vals) s += v * v; const nr = Math.sqrt(s); return new Map(cols.map((j, k) => [j, nr ? vals[k] / nr : 0])); };
    return { vocab, idx, idf, rows: toks.map(vec), vec: s => vec(words(s)) };
  }
  const dotSparse = (a, b) => { let s = 0; for (const [j, v] of a) if (b.has(j)) s += v * b.get(j); return s; };
  const cosine = (a, b) => { let s = 0, na = 0, nb = 0; for (let i = 0; i < a.length; i++) { s += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; } return s / Math.sqrt(na * nb); };
  // rank by score, highest first, ties by index (np.argsort(-s, kind="stable"))
  const rank = s => s.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(x => x[1]);
  // symmetric eigendecomposition by cyclic Jacobi; eigenvalues largest first
  function eigSym(M) {
    const n = M.length, A = M.map(r => r.slice()), V = A.map((_, i) => A.map((_, j) => (i === j ? 1 : 0)));
    for (let sw = 0; sw < 100; sw++) {
      let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += A[p][q] ** 2;
      if (off < 1e-30) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-300) continue;
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
        for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - s * b; A[k][q] = s * a + c * b; }
        for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - s * b; A[q][k] = s * a + c * b; }
        for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - s * b; V[k][q] = s * a + c * b; }
      }
    }
    const ev = A.map((r, i) => r[i]), ord = ev.map((_, i) => i).sort((a, b) => ev[b] - ev[a]);
    return { vals: ord.map(i => ev[i]), vecs: ord.map(i => V.map(r => r[i])) };
  }
  // LSA embeddings: TF-IDF of the fitting texts, then their top singular directions.
  // embed(text, d) = the TF-IDF vector projected on the first d right singular vectors.
  function lsa(fitDocs) {
    const T = tfidf(fitDocs), nV = T.vocab.length, dense = r => { const v = new Float64Array(nV); for (const [j, x] of r) v[j] = x; return v; }, X = T.rows.map(dense);
    const G = X.map(a => X.map(b => { let s = 0; for (let k = 0; k < nV; k++) s += a[k] * b[k]; return s; })), E = eigSym(G);
    const sv = E.vals.map(v => Math.sqrt(Math.max(v, 0))), Vr = E.vecs.map((u, k) => { const v = new Float64Array(nV); if (sv[k] < 1e-12) return v; for (let i = 0; i < X.length; i++) if (u[i]) for (let j = 0; j < nV; j++) v[j] += u[i] * X[i][j]; for (let j = 0; j < nV; j++) v[j] /= sv[k]; return v; });
    const project = (sp, d) => Array.from({ length: d }, (_, k) => { let s = 0; for (const [j, x] of sp) s += x * Vr[k][j]; return s; });
    return { T, sv, Vr, embed: (s, d) => project(T.vec(s), d), embedRow: (i, d) => project(T.rows[i], d) };
  }
  // BM25 over docs, in the same order as the lessons' Python: sorted distinct question words.
  function bm25Index(docs) {
    const tok = docs.map(words), n = docs.length, vocab = [...new Set(tok.flat())].sort(), col = new Map(vocab.map((w, j) => [w, j]));
    const cnt = tok.map(t => { const c = new Map(); t.forEach(w => c.set(w, (c.get(w) || 0) + 1)); return c; }), dl = tok.map(t => t.length);
    let tot = 0; for (const v of dl) tot += v; const avg = tot / n;
    const df = vocab.map(w => cnt.filter(c => c.has(w)).length), idf = df.map(d => Math.log(1 + (n - d + 0.5) / (d + 0.5)));
    const score = (q, k1 = 1.2, b = 0.75) => { const s = Array(n).fill(0); for (const w of [...new Set(words(q))].sort()) { if (!col.has(w)) continue; const j = col.get(w); for (let i = 0; i < n; i++) { const tf = cnt[i].get(w) || 0; s[i] += idf[j] * tf * (k1 + 1) / (tf + k1 * (1 - b + b * dl[i] / avg)); } } return s; };
    return { vocab, col, cnt, dl, avg, df, idf, score };
  }
  const pyList = a => JSON.stringify(a).replace(/,/g, ', ');
  const pyStr = s => JSON.stringify(s);
  return { GUIDE, QS, BACKGROUND, text, words, tfidf, eigSym, lsa, bm25Index, dotSparse, cosine, rank, pyList, pyStr };
})();
