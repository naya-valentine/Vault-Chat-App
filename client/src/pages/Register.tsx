import { useActionState } from 'react'
import { useNavigate } from 'react-router-dom'
import {Link} from 'react-router-dom'

type FormState = {error: string | null}
export default function Register() {
    const navigate = useNavigate()
    const [state, formAction, isPending] = useActionState(
        async (_prev: FormState, formData: FormData): Promise<FormState> =>{
            const username = String(formData.get('username'))
            const password = String(formData.get('password'))
            const credentials = {
                username,
                password
            }
            try {
                const res = await fetch('/api/auth/register', {method: 'POST', headers: {'Content-Type':'application/json'}, body:JSON.stringify(credentials)})
                const data = await res.json()
                if (!res.ok) {
                    return {error: data.error}
                }
                navigate('/login')
                return {error: null}
            } catch {
                return {error: 'Could not reach the server'}
            }
        }, {error: null})
    return(
        <>
            <div className='min-h-screen flex items-center justify-center p-4'>
                <div className='w-full max-w-md p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-5'>
                    <h1 className='font-bold text-2xl text-blue-400'>Register</h1>
                    <form action={formAction} className='space-y-4'>
                        <label htmlFor='username' className='block text-sm mb-1 text-slate-300'>Username:</label>
                        <input name='username' type='text' id='username' className='bg-slate-950 border rounded border-slate-700 text-white w-full px-3 py-2'/>
                        <label htmlFor='password' className='block text-sm mb-1 text-slate-300'>Password:</label>
                        <input name='password' type='password' id='password' minLength={8} className='bg-slate-950 border rounded border-slate-700 text-white w-full px-3 py-2'/>
                        <button disabled={isPending} type='submit' className='w-full bg-blue-600 text-white px-4 py-2 hover:bg-blue-500'>Register</button>
                        <Link to='/register' className='text-blue-400 hover:underline'> Already have an account? </Link>
                        {state.error && <p className='text-sm text-rose-400'>{state.error}</p>}
                    </form>
                </div>
            </div>
            
        </>
    )
}