import Link from 'next/link';

export const metadata = { title: 'Delete your account · Crop Guide' };

/** Public, without signing in: how to delete an account and its data. Google Play asks for such a web page. */
export default function Page() {
  return (
    <div className="stack-lg">
      <section className="card stack" lang="en">
        <h1>Delete your Crop Guide account and data</h1>
        <ol>
          <li><Link href="/login">Sign in</Link> to Crop Guide.</li>
          <li>Press your name at the top, then <strong>Profile</strong>.</li>
          <li>Go down to <strong>My account</strong> and press <strong>Delete my data</strong>.</li>
          <li>Read what will be erased, press <strong>Continue</strong> and enter your password.</li>
        </ol>
        <p>Your account, fields, crops, records, questions (with the expert&apos;s answers to them) and chats are deleted after 60 days. Backup copies may keep them for a short time after that.</p>
        <p><strong>To cancel:</strong> before the 60 days are over, sign in and press <strong>Cancel deletion and sign in</strong>. After that it cannot be undone.</p>
        <p>If you cannot sign in, ask the agriculture office.</p>
      </section>
      <section className="card stack" lang="pa">
        <h2>ਆਪਣਾ Crop Guide ਖਾਤਾ ਅਤੇ ਡਾਟਾ ਮਿਟਾਓ</h2>
        <ol>
          <li>Crop Guide ਵਿੱਚ <Link href="/login">ਸਾਈਨ ਇਨ ਕਰੋ</Link>।</li>
          <li>ਉੱਪਰ ਆਪਣਾ ਨਾਮ ਦਬਾਓ, ਫਿਰ <strong>ਪ੍ਰੋਫ਼ਾਈਲ</strong>।</li>
          <li>ਹੇਠਾਂ <strong>ਮੇਰਾ ਖਾਤਾ</strong> ਤੱਕ ਜਾਓ ਅਤੇ <strong>ਮੇਰਾ ਡਾਟਾ ਮਿਟਾਓ</strong> ਦਬਾਓ।</li>
          <li>ਪੜ੍ਹੋ ਕਿ ਕੀ ਮਿਟੇਗਾ, <strong>ਅੱਗੇ ਵਧੋ</strong> ਦਬਾਓ ਅਤੇ ਪਾਸਵਰਡ ਭਰੋ।</li>
        </ol>
        <p>ਤੁਹਾਡਾ ਖਾਤਾ, ਖੇਤ, ਫ਼ਸਲਾਂ, ਰਿਕਾਰਡ, ਸਵਾਲ (ਅਤੇ ਮਾਹਿਰ ਦੇ ਜਵਾਬ) ਅਤੇ ਗੱਲਬਾਤਾਂ 60 ਦਿਨਾਂ ਬਾਅਦ ਮਿਟਾ ਦਿੱਤੀਆਂ ਜਾਂਦੀਆਂ ਹਨ। ਬੈਕਅੱਪ ਕਾਪੀਆਂ ਵਿੱਚ ਇਹ ਉਸ ਤੋਂ ਬਾਅਦ ਵੀ ਥੋੜ੍ਹੇ ਸਮੇਂ ਲਈ ਰਹਿ ਸਕਦੀਆਂ ਹਨ।</p>
        <p><strong>ਰੱਦ ਕਰਨ ਲਈ:</strong> 60 ਦਿਨ ਪੂਰੇ ਹੋਣ ਤੋਂ ਪਹਿਲਾਂ ਸਾਈਨ ਇਨ ਕਰੋ ਅਤੇ <strong>ਮਿਟਾਉਣਾ ਰੱਦ ਕਰ ਕੇ ਸਾਈਨ ਇਨ ਕਰੋ</strong> ਦਬਾਓ। ਉਸ ਤੋਂ ਬਾਅਦ ਇਹ ਵਾਪਸ ਨਹੀਂ ਹੋ ਸਕਦਾ।</p>
        <p>ਜੇ ਤੁਸੀਂ ਸਾਈਨ ਇਨ ਨਹੀਂ ਕਰ ਸਕਦੇ, ਤਾਂ ਖੇਤੀਬਾੜੀ ਦਫ਼ਤਰ ਨੂੰ ਕਹੋ।</p>
      </section>
    </div>
  );
}
