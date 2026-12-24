import { Logo } from "../logo";
import { signIn } from "../actions";

export default async function Login({ searchParams }: { searchParams: Promise<{invalid?:string}> }) {
  const { invalid } = await searchParams;
  return <main className="login">
    <form action={signIn}>
      <Logo/>
      <h1>Staff sign-in</h1>
      <label htmlFor="key">Admin access key</label>
      <input id="key" type="password" name="key" autoComplete="current-password" required autoFocus/>
      {invalid && <p role="alert">Invalid access key. Try again.</p>}
      <button>Sign in</button>
    </form>
  </main>;
}
