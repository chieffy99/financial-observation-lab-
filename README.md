# Financial Observation Lab

ระบบทดลองพยากรณ์ตลาดทุนและ paper trading ต่อเนื่อง ไม่ใช้เงินจริง

- ทุนตั้งต้นครั้งเดียว 1,000 USD ตามที่ผู้ใช้กำหนดก่อนเริ่มทดลอง; ไม่เติมเงิน ไม่ reset ไม่ใช้ leverage
- เก็บคำพยากรณ์ก่อนผลจริงและตรวจย้อนหลัง; แยกข้อมูลวัดกับผลพยากรณ์
- จำนวนหุ้นเก็บเป็นจำนวนเต็มหน่วย 1/10,000 หุ้น (fractional paper trading); ราคาและเงินเป็น USD cents; จำกัดงบซื้อ 20% ของเงินสดต่อสัญญาณ
- รุ่นเริ่มต้น: daily price observations, directional delta hypothesis, cash/position ledger. กลไกอื่นจะเพิ่มเมื่อมีการทดสอบจริง ไม่ถือว่าผ่านแล้ว
- GitHub Actions: hourly checks, only new complete daily observations create an event. Not a real-time price feed.
- GitHub Pages: publish from main /docs (requires Pages setup).

Run: `node --test` then `node agent.mjs`. No real orders. No API key required for the initial Stooq daily CSV adapter; if unavailable, fail closed and retain ledger.

Research output only; no investment recommendation. Published forecasts and paper trading records are experimental.

## Rights and licensing

Proprietary — All Rights Reserved. Public inspection only; no open-source license is granted for original project materials. See [LICENSE](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.txt). GitHub platform terms and applicable law remain applicable. Third-party materials retain their own licenses.

## Decision transparency

Forecasts record pre-outcome decision evidence in `forecast.decision`. Dashboard articles show the rule, source observations, planned action, constraints and later evaluation separately. The V0 rule engine does not independently select securities as an LLM. Agent commentary is separate in `docs/research/`; it must not invent or overwrite ledger outcomes, and must label proposals as proposals. Prior ledger entries are not rewritten.
