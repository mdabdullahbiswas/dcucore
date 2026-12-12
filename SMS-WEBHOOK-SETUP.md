# DCUCore SMS অটো-ভেরিফাই — সেটআপ নির্দেশিকা

কেউ bKash/Nagad/Rocket-এ টাকা পাঠালে ফোনে আসা SMS থেকে TrxID, অঙ্ক ও মাধ্যম
মিলিয়ে অনুদান নিজে নিজে **অনুমোদিত** হয়ে লিডারবোর্ডে উঠবে। ফর্ম আগে বা
SMS আগে — দুই ক্ষেত্রেই কাজ করবে। একই TrxID দ্বিতীয়বার ব্যবহার করা যাবে না,
অঙ্ক বা মাধ্যম না মিললে অনুমোদন হবে না (অ্যাডমিন ম্যানুয়ালি দেখতে পারবেন)।

আপনার মোট ৩টি কাজ: **(১) Vercel-এ ২টি গোপন মান বসানো, (২) ফোনে অ্যাপ
সেটআপ, (৩) ১০ টাকা দিয়ে টেস্ট।** গোপন মানগুলো চ্যাটে কাউকে পাঠাবেন না।

---

## ধাপ ১ — Firebase থেকে চাবি (Service Account) নিন

1. https://console.firebase.google.com → প্রজেক্ট **dcu-blood-bank** খুলুন।
2. বামে উপরে ⚙️ (Project settings) → **Service accounts** ট্যাব।
3. **Generate new private key** → **Generate key** — একটি `.json` ফাইল
   ডাউনলোড হবে। এই ফাইলটাই সার্ভারের চাবি; কারো সঙ্গে শেয়ার করবেন না,
   GitHub-এ তুলবেন না।

## ধাপ ২ — Vercel-এ গোপন মান বসান

1. https://vercel.com → **dcucore** প্রজেক্ট → **Settings** →
   **Environment Variables**।
2. প্রথমটি যোগ করুন:
   - Name: `FIREBASE_SERVICE_ACCOUNT`
   - Value: ডাউনলোড করা `.json` ফাইলের **পুরো লেখাটা** কপি-পেস্ট করুন
     (ফাইলটি নোটপ্যাডে খুলে সবটুকু কপি করুন)।
   - Environment: **Production** (চাইলে Preview-ও টিক দিন) → Save।
3. দ্বিতীয়টি যোগ করুন:
   - Name: `SMS_WEBHOOK_SECRET`
   - Value: নিজে একটি লম্বা গোপন পাসওয়ার্ড বানান, যেমন ৩০+ অক্ষরের
     এলোমেলো লেখা। এটি শুধু আপনি জানবেন; ফোনের অ্যাপেও একইটি বসাবেন।
   - Environment: **Production** → Save।
4. **Deployments** ট্যাবে গিয়ে সর্বশেষ ডিপ্লয়মেন্টের ⋯ মেনু থেকে
   **Redeploy** করুন (নতুন মান কার্যকর হতে রিডিপ্লয় লাগে)।
5. যাচাই: ব্রাউজারে খুলুন https://dcucore.vercel.app/api/sms-webhook —
   `"configured":true` দেখালে সার্ভার তৈরি। `false` দেখালে ধাপ ২ আবার
   দেখুন (নাম হুবহু ঠিক আছে কি না, Redeploy হয়েছে কি না)।

## ধাপ ৩ — ফোনে অ্যাপ সেটআপ (যেকোনো একটি)

যে ফোনে bKash/Nagad/Rocket-এর সিম আছে, সেই ফোনেই বসাবেন।

### বিকল্প A: SMS Forwarder (ফ্রি, ওপেন-সোর্স)

1. GitHub/F-Droid থেকে **SmsForwarder** (pppscn) ইনস্টল করুন, SMS পড়ার
   অনুমতি দিন।
2. নতুন **Sender (Webhook)** যোগ করুন:
   - URL: `https://dcucore.vercel.app/api/sms-webhook`
   - Method: `POST`
   - Header যোগ করুন: নাম `x-api-key`, মান = ধাপ ২-এর
     `SMS_WEBHOOK_SECRET`-এ যা দিয়েছেন হুবহু সেটি।
   - Body template (JSON):
     ```json
     {"sender":"{{from}}","message":"{{content}}"}
     ```
     (অ্যাপের সংস্করণে প্লেসহোল্ডার আলাদা হলেও সমস্যা নেই — সার্ভার যেকোনো
     JSON থেকে SMS-এর লেখা খুঁজে নেয়।)
3. নতুন **Rule** যোগ করুন: প্রেরক (sender) শর্তে `bKash`, `NAGAD`,
   `16216` — শুধু এই তিনটির SMS যাবে, ব্যক্তিগত SMS যাবে না।
   Rule-টি উপরের Webhook sender-এর সঙ্গে যুক্ত করুন।

### বিকল্প B: MacroDroid (Play Store)

1. MacroDroid ইনস্টল করে SMS অনুমতি দিন। নতুন Macro বানান:
2. **Trigger:** SMS Received → নির্দিষ্ট নম্বর/নাম: `bKash`, `NAGAD`,
   `16216` যোগ করুন।
3. **Action:** HTTP Request →
   - Method: `POST`, URL: `https://dcucore.vercel.app/api/sms-webhook`
   - Content Type: `application/json`
   - Header: `x-api-key` = আপনার গোপন পাসওয়ার্ড
   - Body:
     ```json
     {"sender":"[sms_number]","message":"[sms_message]"}
     ```
4. Macro সেভ করে চালু রাখুন।

### ফোনের জরুরি সেটিংস (না করলে মাঝে মাঝে মিস হবে)

- অ্যাপটির **Battery Optimization বন্ধ / Unrestricted** করুন
  (Settings → Apps → অ্যাপ → Battery → Unrestricted)।
- অ্যাপটি **Auto-start / Background** অনুমতি দিন (Xiaomi/Oppo/Vivo-তে
  বিশেষ করে)।
- ফোনে ইন্টারনেট (ডাটা/Wi-Fi) চালু রাখুন; SMS আসার মুহূর্তে নেট না
  থাকলে অ্যাপ পরে আবার পাঠানোর চেষ্টা করবে কি না অ্যাপের সেটিংসে দেখুন
  (Retry চালু রাখুন)।

## ধাপ ৪ — টেস্ট (১০ টাকা)

1. অন্য নম্বর থেকে আপনার নম্বরে bKash-এ **১০ টাকা** Send Money করুন।
2. https://dcucore.vercel.app/support -এ গিয়ে নাম, 10, bKash আর SMS-এ
   পাওয়া TrxID দিয়ে ফর্ম জমা দিন।
3. সফল হলে সঙ্গে সঙ্গে দেখাবে: **“আপনার অনুদান যাচাই হয়ে গেছে —
   লিডারবোর্ডে নাম যোগ হয়েছে।”** লিডারবোর্ডেও নাম উঠবে।
4. উল্টো ক্রমও টেস্ট করুন: আগে ফর্ম জমা দিন, তারপর টাকা পাঠান — SMS
   পৌঁছালেই ট্র্যাকিং কোডে অবস্থা **অনুমোদিত** দেখাবে।
5. অ্যাডমিন প্যানেলে ওই অনুদানের পাশে **“SMS অটো-যাচাই”** ব্যাজ দেখাবে।

## সমস্যা হলে

| লক্ষণ | কারণ / সমাধান |
|---|---|
| `/api/sms-webhook`-এ `configured:false` | Vercel-এ মান বসেনি বা Redeploy হয়নি |
| ফর্ম জমা দিলে যাচাই হয় না, pending থাকে | ফোনের অ্যাপ SMS পাঠায়নি — অ্যাপের লগ/Retry দেখুন, ব্যাটারি সেটিংস দেখুন |
| অ্যাপে 401 error | অ্যাপের `x-api-key` আর Vercel-এর `SMS_WEBHOOK_SECRET` এক নয় |
| অঙ্ক মিলছে না | ফর্মে SMS-এর হুবহু অঙ্ক লিখতে হবে; ভুল হলে অ্যাডমিন ম্যানুয়ালি অনুমোদন করতে পারবেন |
| Nagad/Rocket কাজ করে না | Rule/Trigger-এ `NAGAD` ও `16216` যোগ আছে কি না দেখুন |

## নিরাপত্তা

- `SMS_WEBHOOK_SECRET` আর service-account `.json` ফাইল — দুটোই পাসওয়ার্ডের
  মতো। চ্যাট, GitHub বা কারো কাছে পাঠাবেন না।
- সন্দেহ হলে Vercel-এ `SMS_WEBHOOK_SECRET` বদলে ফোনের অ্যাপেও বদলে দিন;
  Firebase থেকে পুরোনো key মুছে নতুন key বানিয়ে Vercel-এ বসান।
- সার্ভার শুধু TrxID, অঙ্ক, মাধ্যম ও প্রেরকের নাম সংরক্ষণ করে — পুরো SMS
  বা ব্যালান্স সংরক্ষণ করে না।
