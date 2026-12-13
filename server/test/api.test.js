const assert = require('assert');
const app = require('../app');
const http = require('http');

let server;
const PORT = 5099;

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: 'localhost',
      port: PORT,
      path,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    }, res => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, body });
        }
      });
    });
    req.on('error', reject);
    if (options.body) {
      req.write(JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runTests() {
  console.log("🧪 Starting Automated Backend Verification Tests...\n");

  server = app.listen(PORT);
  await new Promise(r => setTimeout(r, 200));

  try {
    // 1. Health check
    console.log("1. Testing GET /api/health...");
    const health = await request('/api/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.body.status, "ok");
    console.log("   ✓ Health check passed.");

    // 2. Cases listing
    console.log("2. Testing GET /api/cases...");
    const casesRes = await request('/api/cases');
    assert.strictEqual(casesRes.status, 200);
    assert.strictEqual(casesRes.body.cases.length, 4);
    assert.deepStrictEqual(casesRes.body.cases.map(c => c.id), ['case1', 'case2', 'case3', 'case4']);
    console.log("   ✓ All 4 case studies loaded.");

    // 3. Security Sanitization (No flag leak, no answer leak)
    console.log("3. Testing Security Sanitization on GET /api/cases/case1...");
    const c1 = await request('/api/cases/case1');
    assert.strictEqual(c1.status, 200);
    assert.strictEqual(c1.body.case.progress.unlockedFlag, null);
    assert.strictEqual(JSON.stringify(c1.body).includes("CTF{SOC_CASE_01_SUCCESS}"), false, "FLAG LEAK DETECTED!");
    assert.strictEqual(JSON.stringify(c1.body.case.questions).includes("acceptedAnswers"), false, "ACCEPTED ANSWERS LEAKED!");
    console.log("   ✓ Sanitization verified: Flags and answer keys are protected server-side.");

    // 4. Safe KQL Query Execution
    console.log("4. Testing Safe KQL Query Parser on POST /api/cases/case1/query...");
    const qRes1 = await request('/api/cases/case1/query', {
      method: 'POST',
      body: { query: 'SecurityEvent | where EventID == 4625' }
    });
    assert.strictEqual(qRes1.status, 200);
    assert.strictEqual(qRes1.body.success, true);
    assert.strictEqual(qRes1.body.count, 14, `Expected 14 Event 4625 records, got ${qRes1.body.count}`);
    console.log(`   ✓ KQL query succeeded: Found ${qRes1.body.count} failed logon records.`);

    // 5. Test String & Multi-field KQL Filter
    console.log("5. Testing KQL Multi-Filter on POST /api/cases/case1/query...");
    const qRes2 = await request('/api/cases/case1/query', {
      method: 'POST',
      body: { query: 'SecurityEvent | where EventID == 4624 and LogonType == 10' }
    });
    assert.strictEqual(qRes2.status, 200);
    assert.strictEqual(qRes2.body.count, 1, "Expected 1 successful RDP logon");
    console.log("   ✓ Multi-filter KQL query succeeded.");

    // 6. Test Answer Submission & Scoring
    console.log("6. Testing POST /api/cases/case1/answer (Wrong & Correct submissions)...");
    // Incorrect answer
    const wrongAns = await request('/api/cases/case1/answer', {
      method: 'POST',
      body: { questionId: 'q1_1', answer: 'admin@apexcorp.internal' }
    });
    assert.strictEqual(wrongAns.body.isCorrect, false);

    // Correct answer
    const rightAns = await request('/api/cases/case1/answer', {
      method: 'POST',
      body: { questionId: 'q1_1', answer: 'j.doe@apexcorp.internal' }
    });
    assert.strictEqual(rightAns.body.isCorrect, true);
    assert(rightAns.body.pointsEarned > 0);
    console.log(`   ✓ Scoring verified: Correct answer scored +${rightAns.body.pointsEarned} pts.`);

    // 7. Test Hint Request
    console.log("7. Testing POST /api/cases/case1/hint...");
    const hintRes = await request('/api/cases/case1/hint', {
      method: 'POST',
      body: { questionId: 'q1_2' }
    });
    assert.strictEqual(hintRes.body.success, true);
    assert(hintRes.body.hint.length > 0);
    console.log(`   ✓ Hint revealed with penalty: "${hintRes.body.hint}"`);

    // 8. Test Defensive Response Actions
    console.log("8. Testing POST /api/cases/case1/action (Execute containment)...");
    const actRes = await request('/api/cases/case1/action', {
      method: 'POST',
      body: {
        actionId: 'action_disable_account',
        target: 'j.doe@apexcorp.internal',
        rationale: 'Active credential compromise detected'
      }
    });
    assert.strictEqual(actRes.body.success, true);
    assert.strictEqual(actRes.body.isAppropriate, true);
    console.log("   ✓ Defensive action executed and audited successfully.");

    // 9. Test Dashboard Stats
    console.log("9. Testing GET /api/dashboard/stats...");
    const dashRes = await request('/api/dashboard/stats');
    assert.strictEqual(dashRes.status, 200);
    assert(dashRes.body.stats.totalScore > 0);
    assert.strictEqual(dashRes.body.stats.severityChartData.length, 4);
    console.log(`   ✓ Dashboard statistics computed: Total Score = ${dashRes.body.stats.totalScore}`);

    // 10. Test Reset Endpoint
    console.log("10. Testing POST /api/instructor/reset-case/case1...");
    const resetRes = await request('/api/instructor/reset-case/case1', { method: 'POST' });
    assert.strictEqual(resetRes.body.success, true);
    console.log("   ✓ Case reset cleanly.");

    console.log("\n🎉 ALL 10 BACKEND VERIFICATION TESTS PASSED SUCCESSFULLY!\n");
  } catch (err) {
    console.error("❌ Test failed:", err);
    process.exitCode = 1;
  } finally {
    server.close();
  }
}

runTests();
