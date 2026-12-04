# NatureVista — Android setup guide (বাংলা)

## 1) ফাইল খোলা
1. ZIP ফাইল Extract করে `NatureVista` ফোল্ডারটি Android ফোনে রাখো।
2. Acode-এ Open Folder করে `NatureVista` নির্বাচন করো।
3. `index.html` ফাইল Preview করলে Supabase যুক্ত করার আগে ডিজাইনের কিছু অংশ দেখা যাবে।

## 2) Supabase project তৈরি
1. https://supabase.com/dashboard এ গিয়ে Free account / project তৈরি করো।
2. Project তৈরি হলে Project Settings → API (বা API Keys) থেকে Project URL এবং Publishable key কপি করো।
3. `assets/js/supabase-config.js` খুলে:
   - `YOUR_SUPABASE_PROJECT_URL` এর জায়গায় Project URL
   - `YOUR_SUPABASE_PUBLISHABLE_KEY` এর জায়গায় Publishable key
   বসাও। `service_role` বা Secret key কখনো বসাবে না।

## 3) Database ও Storage তৈরি
1. Supabase → SQL Editor → New query খোলো।
2. `supabase/schema.sql`-এর সম্পূর্ণ কোড কপি করে SQL Editor-এ paste করে Run করো।
3. সফল হলে Table Editor-এ `profiles` ও `submissions` টেবিল দেখবে।
4. Authentication → Providers → Email চালু আছে কি না দেখো।
5. Email confirmation চালু থাকলে নতুন ব্যবহারকারীকে ইমেইল নিশ্চিত করতে হবে।

## 4) প্রথম Admin বানানো
1. ওয়েবসাইটের `signup.html` থেকে নিজের ইমেইল দিয়ে account তৈরি করো।
2. Supabase → Authentication → Users-এ গিয়ে নিজের User UID কপি করো।
3. SQL Editor-এ নিচের কমান্ড চালাও; UUID-এর জায়গায় নিজের UID বসাবে:

   update public.profiles set role = 'admin' where id = 'YOUR_AUTH_USER_UUID';

4. এরপর `https://YOUR-SITE/admin/` পেজে নিজের account দিয়ে sign in করা অবস্থায় প্রবেশ করো। Admin approval panel ব্যবহার করতে পারবে।

## 5) লোকালি পরীক্ষা
Acode Preview-এ ES modules / Supabase network request সবসময় কাজ নাও করতে পারে। সম্ভব হলে GitHub Pages-এ publish করে HTTPS URL থেকে পরীক্ষা করো।

## 6) GitHub Pages-এ প্রকাশ
1. GitHub-এ একটি নতুন **Public** repository তৈরি করো, যেমন `naturevista`।
2. এই ফোল্ডারের ভেতরের সব ফাইল repository-র root-এ upload করো (ফোল্ডার `NatureVista`-কে আরেকটি nested folder হিসেবে রেখো না)।
3. Repository → Settings → Pages → Deploy from a branch → `main` / root → Save।
4. কিছুক্ষণ পর GitHub Pages URL তৈরি হবে।
5. Supabase → Authentication → URL Configuration-এ Site URL এবং Redirect URLs-এ তোমার GitHub Pages URL যোগ করো।

## গুরুত্বপূর্ণ নিরাপত্তা ও সীমাবদ্ধতা
- এই starter version-এ সব user submission প্রথমে `pending`; Admin approve করলে public feed-এ দেখা যায়।
- Storage bucket public রাখা হয়েছে, কারণ public gallery-তে media URL দেখাতে হবে। তাই upload করা ফাইলের URL জানলে pending অবস্থাতেও কেউ সেটি দেখতে পারে। ব্যক্তিগত/সংবেদনশীল ফাইল আপলোড কোরো না।
- Admin role শুধু নিজের trusted account-কে দেবে। Publishable key public website-এ থাকা স্বাভাবিক; Secret/service_role key কখনো browser code-এ দেবে না।
- User-uploaded content প্রকাশের আগে copyright, privacy, safety ও moderation যাচাই করো।
- এটি একটি starter implementation; production launch-এর আগে spam protection, report/takedown process, file scanning, rate limiting এবং Terms of Use যোগ করা উচিত।
- Free hosting/storage-এর usage limit আছে; অনেক বড় ভিডিও বা বেশি traffic হলে paid service বা আলাদা video hosting লাগতে পারে।
