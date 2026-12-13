const assert = require('assert');
const app = require('../app');
const http = require('http');

let server;
const PORT = 5098;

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

async function runE2ETests() {
  console.log("🚀 Starting Full End-to-End Multi-Case CTF Challenge Verification...\n");

  server = app.listen(PORT);
  await new Promise(r => setTimeout(r, 200));

  try {
    // 0. Clean reset
    await request('/api/instructor/reset-all', { method: 'POST' });

    // -------------------------------------------------------------
    // CASE 1: Brute-Force & Compromise
    // -------------------------------------------------------------
    console.log("==> Solving Case 1: Brute-Force Attack and Account Compromise...");
    const c1q1 = await request('/api/cases/case1/answer', {
      method: 'POST', body: { questionId: 'q1_1', answer: 'j.doe@apexcorp.internal' }
    });
    assert.strictEqual(c1q1.body.isCorrect, true);

    const c1q2 = await request('/api/cases/case1/answer', {
      method: 'POST', body: { questionId: 'q1_2', answer: '185.220.101.5' }
    });
    assert.strictEqual(c1q2.body.isCorrect, true);

    const c1q3 = await request('/api/cases/case1/answer', {
      method: 'POST', body: { questionId: 'q1_3', answer: '14' }
    });
    assert.strictEqual(c1q3.body.isCorrect, true);

    const c1q4 = await request('/api/cases/case1/answer', {
      method: 'POST', body: { questionId: 'q1_4', answer: '2026-09-27T03:14:22Z' }
    });
    assert.strictEqual(c1q4.body.isCorrect, true);

    const c1q5 = await request('/api/cases/case1/answer', {
      method: 'POST', body: { questionId: 'q1_5', answer: '10' }
    });
    assert.strictEqual(c1q5.body.isCorrect, true);

    const c1q6 = await request('/api/cases/case1/answer', {
      method: 'POST', body: { questionId: 'q1_6', answer: 'Escalate to Tier 2 Incident Response as confirmed compromise' }
    });
    assert.strictEqual(c1q6.body.isCorrect, true);

    // Required Actions for Case 1
    await request('/api/cases/case1/action', {
      method: 'POST', body: { actionId: 'action_disable_account', target: 'j.doe' }
    });
    const c1FinalAct = await request('/api/cases/case1/action', {
      method: 'POST', body: { actionId: 'action_block_ip', target: '185.220.101.5' }
    });
    assert.strictEqual(c1FinalAct.body.caseCompleted, true);
    assert.strictEqual(c1FinalAct.body.unlockedFlag, "CTF{SOC_CASE_01_SUCCESS}");
    console.log("    ✓ Case 1 Solved! Flag 1 Unlocked: CTF{SOC_CASE_01_SUCCESS}");

    // -------------------------------------------------------------
    // CASE 2: Phishing Email and Malicious Attachment
    // -------------------------------------------------------------
    console.log("==> Solving Case 2: Phishing Email and Malicious Attachment...");
    await request('/api/cases/case2/answer', {
      method: 'POST', body: { questionId: 'q2_1', answer: 'urgent-invoices-corp.com' }
    });
    await request('/api/cases/case2/answer', {
      method: 'POST', body: { questionId: 'q2_2', answer: 'WKST-FIN-03' }
    });
    await request('/api/cases/case2/answer', {
      method: 'POST', body: { questionId: 'q2_3', answer: 'fail' }
    });
    await request('/api/cases/case2/answer', {
      method: 'POST', body: { questionId: 'q2_4', answer: 'Invoice_Sept2026_Q3.docm' }
    });
    await request('/api/cases/case2/answer', {
      method: 'POST', body: { questionId: 'q2_5', answer: 'powershell.exe' }
    });
    await request('/api/cases/case2/answer', {
      method: 'POST', body: { questionId: 'q2_6', answer: 'cdn-update-check.org' }
    });
    await request('/api/cases/case2/answer', {
      method: 'POST', body: { questionId: 'q2_7', answer: '203.0.113.88' }
    });

    // Required Actions for Case 2
    await request('/api/cases/case2/action', {
      method: 'POST', body: { actionId: 'action_isolate_endpoint', target: 'WKST-FIN-03' }
    });
    await request('/api/cases/case2/action', {
      method: 'POST', body: { actionId: 'action_block_domain', target: 'cdn-update-check.org' }
    });
    const c2FinalAct = await request('/api/cases/case2/action', {
      method: 'POST', body: { actionId: 'action_quarantine_email', target: 'Exchange' }
    });
    assert.strictEqual(c2FinalAct.body.caseCompleted, true);
    assert.strictEqual(c2FinalAct.body.unlockedFlag, "CTF{SOC_CASE_02_SUCCESS}");
    console.log("    ✓ Case 2 Solved! Flag 2 Unlocked: CTF{SOC_CASE_02_SUCCESS}");

    // -------------------------------------------------------------
    // CASE 3: Data Exfiltration
    // -------------------------------------------------------------
    console.log("==> Solving Case 3: Data Exfiltration and Suspicious Outbound Traffic...");
    await request('/api/cases/case3/answer', {
      method: 'POST', body: { questionId: 'q3_1', answer: '10.0.4.15' }
    });
    await request('/api/cases/case3/answer', {
      method: 'POST', body: { questionId: 'q3_2', answer: 'WKST-FIN-09' }
    });
    await request('/api/cases/case3/answer', {
      method: 'POST', body: { questionId: 'q3_3', answer: 'r.vance' }
    });
    await request('/api/cases/case3/answer', {
      method: 'POST', body: { questionId: 'q3_4', answer: 'Project_Titan_Valuation.zip' }
    });
    await request('/api/cases/case3/answer', {
      method: 'POST', body: { questionId: 'q3_5', answer: '198.51.100.99' }
    });
    await request('/api/cases/case3/answer', {
      method: 'POST', body: { questionId: 'q3_6', answer: 'mega-cloud-storage-sync.net' }
    });
    await request('/api/cases/case3/answer', {
      method: 'POST', body: { questionId: 'q3_7', answer: '4.28' }
    });

    // Required Actions for Case 3
    await request('/api/cases/case3/action', {
      method: 'POST', body: { actionId: 'action_isolate_wkst', target: 'WKST-FIN-09' }
    });
    await request('/api/cases/case3/action', {
      method: 'POST', body: { actionId: 'action_block_egress', target: '198.51.100.99' }
    });
    const c3FinalAct = await request('/api/cases/case3/action', {
      method: 'POST', body: { actionId: 'action_preserve_forensics', target: 'Firewall & NetFlow' }
    });
    assert.strictEqual(c3FinalAct.body.caseCompleted, true);
    assert.strictEqual(c3FinalAct.body.unlockedFlag, "CTF{SOC_CASE_03_SUCCESS}");
    console.log("    ✓ Case 3 Solved! Flag 3 Unlocked: CTF{SOC_CASE_03_SUCCESS}");

    // -------------------------------------------------------------
    // CASE 4: Ransomware Activity and IR
    // -------------------------------------------------------------
    console.log("==> Solving Case 4: Ransomware-like Activity and Incident Response...");
    await request('/api/cases/case4/answer', {
      method: 'POST', body: { questionId: 'q4_1', answer: 'WKST-DEV-04' }
    });
    await request('/api/cases/case4/answer', {
      method: 'POST', body: { questionId: 'q4_2', answer: 'update_patch.exe' }
    });
    await request('/api/cases/case4/answer', {
      method: 'POST', body: { questionId: 'q4_3', answer: 'vssadmin.exe' }
    });
    await request('/api/cases/case4/answer', {
      method: 'POST', body: { questionId: 'q4_4', answer: 'svc_backup' }
    });
    await request('/api/cases/case4/answer', {
      method: 'POST', body: { questionId: 'q4_5', answer: '.locked' }
    });
    await request('/api/cases/case4/answer', {
      method: 'POST', body: { questionId: 'q4_6', answer: 'HEALTHY_INTACT' }
    });
    await request('/api/cases/case4/answer', {
      method: 'POST', body: { questionId: 'q4_7', answer: 'Contain compromised hosts and disable svc_backup -> Eradicate malware and verify root cause -> Restore from immutable backups into isolated VLAN -> Reconnect with continuous monitoring' }
    });

    // Required Actions for Case 4
    await request('/api/cases/case4/action', {
      method: 'POST', body: { actionId: 'action_isolate_endpoints', target: 'WKST-DEV-04 & FILESRV02' }
    });
    await request('/api/cases/case4/action', {
      method: 'POST', body: { actionId: 'action_disable_service_account', target: 'svc_backup' }
    });
    const c4FinalAct = await request('/api/cases/case4/action', {
      method: 'POST', body: { actionId: 'action_validate_backups', target: 'BACKUP-SRV' }
    });
    assert.strictEqual(c4FinalAct.body.caseCompleted, true);
    assert.strictEqual(c4FinalAct.body.unlockedFlag, "CTF{SOC_CASE_04_SUCCESS}");
    console.log("    ✓ Case 4 Solved! Flag 4 Unlocked: CTF{SOC_CASE_04_SUCCESS}");

    // -------------------------------------------------------------
    // Verify Flag Vault has all 4 flags unlocked
    // -------------------------------------------------------------
    console.log("==> Verifying Flag Vault on GET /api/flags...");
    const vaultRes = await request('/api/flags');
    assert.strictEqual(vaultRes.body.totalCaptured, 4);
    assert.strictEqual(vaultRes.body.flags[0].flag, "CTF{SOC_CASE_01_SUCCESS}");
    assert.strictEqual(vaultRes.body.flags[1].flag, "CTF{SOC_CASE_02_SUCCESS}");
    assert.strictEqual(vaultRes.body.flags[2].flag, "CTF{SOC_CASE_03_SUCCESS}");
    assert.strictEqual(vaultRes.body.flags[3].flag, "CTF{SOC_CASE_04_SUCCESS}");
    console.log("    ✓ Flag Vault contains all 4 unlocked flags.");

    // -------------------------------------------------------------
    // Verify Final Report
    // -------------------------------------------------------------
    console.log("==> Verifying Final Report on GET /api/report...");
    const reportRes = await request('/api/report');
    assert.strictEqual(reportRes.body.report.completedCasesCount, 4);
    assert(reportRes.body.report.totalScore > 600);
    console.log(`    ✓ Final Report compiled: Total Score = ${reportRes.body.report.totalScore} pts, Rank = ${reportRes.body.report.currentRank}`);

    // Reset back to clean initial state for fresh player use
    await request('/api/instructor/reset-all', { method: 'POST' });
    console.log("    ✓ Clean reset performed.");

    console.log("\n🎉 ALL 4 CASE STUDIES & WORKFLOWS VERIFIED END-TO-END SUCCESSFULLY!\n");
  } catch (err) {
    console.error("❌ E2E Test failed:", err);
    process.exitCode = 1;
  } finally {
    server.close();
  }
}

runE2ETests();
