// Legacy Stage base (kept for backward compatibility of older quiz endpoints)
const BASE = 'https://jm17jkx8q9.execute-api.ap-south-1.amazonaws.com/Stage';
// Production base for new unified bot/session endpoints
const PROD_BASE = 'https://b3bsveglc5iuzrvman7mqwzdq40zeoyi.lambda-url.ap-south-1.on.aws';

// New simplified session creation (production)
export async function createSessionSimple(tenantId: string) {
  const url = `${PROD_BASE}/session_manager/create_session?tenant_id=${encodeURIComponent(tenantId)}`;
  const res = await fetch(url, { method: 'POST', headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error('create_session (prod) failed');
  return res.json();
}

// Unified bot query endpoint (production)
export async function botQuery(params: { tenantId: string; sessionId: string; query: string; actionInfo?: any }) {
  const { tenantId, sessionId, query, actionInfo } = params;
  const res = await fetch(`${PROD_BASE}/bot/query`, {
    method: 'POST',
    headers: { accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query,
      session_id: sessionId,
      tenant_id: tenantId,
      action_info: actionInfo || {}
    })
  });
  if (!res.ok) throw new Error('bot/query failed');
  return res.json();
}

export async function createSession() {
  const res = await fetch(`${BASE}/quiz/create_session`, {
    method: 'POST',
    headers: { accept: 'application/json' }
  });
  if (!res.ok) throw new Error('create_session failed');
  return res.json();
}

export async function submitLeadGen(tenantId: string, sessionId: string, data: { name: string; contact_no: string; email_id: string; }) {
  const res = await fetch(`${BASE}/quiz/submit_lead_gen_info`, {
    method: 'POST',
    headers: { accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ tenant_id: tenantId, session_id: sessionId, ...data })
  });
  if (!res.ok) throw new Error('submit_lead_gen_info failed');
  return res.json();
}

export async function prepareQuiz(tenantId: string, sessionId: string) {
  const res = await fetch(`${BASE}/quiz/prepare_quiz?tenant_id=${tenantId}`, {
    method: 'POST',
    headers: { accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ session_id: sessionId, tenant_id: tenantId })
  });
  if (!res.ok) throw new Error('prepare_quiz failed');
  return res.json();
}

export async function nextQuestion(tenantId: string, sessionId: string, lastQuestionNo?: number, optionChosen?: number) {
  let url = `${BASE}/quiz/next_question?tenant_id=${tenantId}&session_id=${sessionId}`;
  if (typeof lastQuestionNo !== 'undefined' && typeof optionChosen !== 'undefined') {
    url += `&last_question_no=${lastQuestionNo}&option_chosen=${optionChosen}`;
  }
  const res = await fetch(url, { method: 'GET', headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error('next_question failed');
  return res.json();
}

export async function getRecommendations(tenantId: string, sessionId: string) {
  const res = await fetch(`${BASE}/recommendations/get_recommendations`, {
    method: 'POST',
    headers: { accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ tenant_id: tenantId, session_id: sessionId })
  });
  if (!res.ok) throw new Error('get_recommendations failed');
  return res.json();
}

export async function chatQuery(tenantId: string, sessionId: string, query: string) {
  const url = `${BASE}/chat/query?query=${encodeURIComponent(query)}&session_id=${encodeURIComponent(sessionId)}&tenant_id=${encodeURIComponent(tenantId)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { accept: 'application/json' },
  });
  if (!res.ok) throw new Error('chat_query failed');
  return res.json();
}
