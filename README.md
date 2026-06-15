# Shopee Affiliate AI Agent

เว็บแอป Next.js สำหรับค้นหา keyword สินค้า Shopee, สร้างลิงก์ค้นหา/affiliate, วิเคราะห์คะแนนสินค้า และสร้างคอนเทนต์ภาษาไทยสำหรับทำ Shopee Affiliate

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui-style local components
- OpenAI Responses API
- Postgres-compatible storage ผ่าน `DATABASE_URL` เช่น Supabase หรือ Neon
- Local JSON fallback สำหรับ development
- In-memory fallback สำหรับ Vercel MVP เมื่อยังไม่ตั้งค่า database

## ฟีเจอร์หลัก

- ช่องกรอกชื่อสินค้า เช่น `Lenovo LOQ RTX5060`, `ESP32`, `พัดลมพกพา`
- Optional field สำหรับวางลิงก์สินค้า Shopee โดยตรง
- สร้างลิงก์ค้นหา Shopee จาก keyword อัตโนมัติ
- พยายามอ่านข้อมูลสินค้าจาก Shopee search page ก่อน ถ้าไม่ได้จะ fallback เป็น search link
- ตั้งค่า Shopee Affiliate tracking ID และ affiliate base link ได้ในหน้า Settings
- แปลงลิงก์สินค้าเป็น affiliate link ด้วย placeholder `{url}`, `{encodedUrl}`, `{trackingId}`
- สร้างโพสต์ Facebook, สคริปต์ TikTok 30 วินาที, แคปชัน, จุดขาย, กลุ่มเป้าหมาย, hashtag และ image prompt
- ให้คะแนนสินค้า 0-100
- บันทึกประวัติการค้นหาและคอนเทนต์
- มีปุ่ม Copy สำหรับคอนเทนต์และลิงก์สำคัญ

## ติดตั้ง

```bash
npm install
```

บน Windows ถ้า PowerShell บล็อก `npm.ps1` ให้ใช้:

```bash
npm.cmd install
```

## Environment Variables

คัดลอกไฟล์ตัวอย่าง:

```bash
copy .env.example .env
```

ใส่ค่า:

```env
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4.1-mini
DATABASE_URL=
```

ห้ามใส่ API key ลงใน source code โดยตรง

## Storage

โปรเจกต์นี้ปรับให้พร้อม deploy บน Vercel แล้ว โดยไม่ใช้ SQLite file เป็น production storage

- ถ้ามี `DATABASE_URL`: ใช้ Postgres-compatible database เช่น Supabase หรือ Neon และบันทึกข้อมูลถาวร
- ถ้าไม่มี `DATABASE_URL` และรัน local: ใช้ local JSON file ที่ `data/shopee-affiliate-ai-agent.json`
- ถ้าไม่มี `DATABASE_URL` และ deploy บน Vercel: ใช้ in-memory fallback สำหรับ MVP เท่านั้น ข้อมูลอาจหายเมื่อ serverless function restart

หมายเหตุ: SQLite แบบไฟล์ถาวรไม่เหมาะกับ Vercel serverless เพราะ filesystem ไม่ได้ออกแบบมาเป็น persistent database สำหรับ production ควรใช้ Supabase หรือ Neon Postgres แทน

## รัน Development Server

```bash
npm run dev
```

หรือบน Windows:

```bash
npm.cmd run dev
```

เปิดเว็บ:

```text
http://localhost:3000
```

## คำสั่งตรวจสอบ

```bash
npm run lint
npm run typecheck
npm run build
```

## Deploy to Vercel

1. สมัครหรือเข้าสู่ระบบที่ [Vercel](https://vercel.com)
2. Push โปรเจกต์นี้ขึ้น GitHub repository
3. ใน Vercel เลือก `Add New Project`
4. เลือก `Import Git Repository`
5. เลือก repository ของ `Shopee Affiliate AI Agent`
6. Framework Preset ให้เลือก `Next.js`
7. ตั้งค่า Environment Variables:
   - `OPENAI_API_KEY` ใส่ OpenAI API key ของคุณ
   - `OPENAI_MODEL` เช่น `gpt-4.1-mini`
   - `DATABASE_URL` ใส่ connection string ของ Supabase หรือ Neon ถ้าต้องการบันทึกข้อมูลถาวร
8. กด `Deploy`

ถ้าต้องการ deploy MVP อย่างรวดเร็ว สามารถเว้น `DATABASE_URL` ว่างได้ แต่ Settings และ History จะเป็น in-memory fallback และไม่ควรใช้เป็น production storage

## Supabase หรือ Neon

ใช้ connection string แบบ Postgres เช่น:

```env
DATABASE_URL=postgres://user:password@host:5432/database
```

แอปจะสร้างตารางเหล่านี้ให้อัตโนมัติเมื่อเรียก API ครั้งแรก:

- `affiliate_settings`
- `affiliate_runs`

## Shopee Search Fallback

Shopee ไม่มี public API สำหรับข้อมูล affiliate/product ในโปรเจกต์นี้ จึงใช้แนวทาง:

1. สร้างลิงก์ค้นหาจาก keyword
2. พยายามอ่านข้อมูลจากหน้า search แบบ best effort
3. ถ้าอ่านไม่ได้ แสดง search link ให้ผู้ใช้เลือกสินค้าเอง
4. ถ้าผู้ใช้วาง product URL เอง ระบบจะใช้ URL นั้นสำหรับ affiliate conversion

## Affiliate Base Link

ตัวอย่างรูปแบบที่รองรับ:

```text
https://example-affiliate-link.com/convert?url={encodedUrl}&sub_id={trackingId}
```

ถ้าใส่เฉพาะ Tracking ID ระบบจะ append `sub_id` และ UTM ลงใน product URL เพื่อช่วยติดตามภายใน แต่การแปลงลิงก์ Shopee Affiliate จริงอาจต้องทำใน Shopee Affiliate Portal ตามข้อกำหนดของบัญชีผู้ใช้

## Security

- `.env` ถูก ignore แล้ว
- ไม่มีการ hardcode API key
- API key ใช้เฉพาะฝั่ง server route
- `DATABASE_URL` ต้องตั้งค่าใน Environment Variables ของ Vercel ไม่ควร commit ลง repo
- `npm audit` อาจรายงาน moderate vulnerability จาก `postcss@8.4.31` ที่ Next.js pin เป็น dependency ย่อยอยู่ในปัจจุบัน และ `npm audit fix` แบบไม่ force ยังแก้ไม่ได้โดยไม่ทำให้ dependency tree เปลี่ยนแบบ breaking
