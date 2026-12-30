import { useActionState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {Link} from 'react-router-dom'

type FormState = { error: string | null }
export default function Login() {
    const { setUser } = useAuth()
    const navigate = useNavigate()

    const [state, formAction, isPending] = useActionState(
        async (_prev: FormState, formData: FormData): Promise<FormState> => {
            try {
                const username = String(formData.get('username'))
                const password = String(formData.get('password'))
                const credentials = {
                    username,
                    password
                }
                const res = await fetch('/api/auth/login', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(credentials) })
                const data = await res.json() 
                if (!res.ok) {
                    return {error: data.error}
                } else {
                    setUser(data)
                    navigate('/rooms')
                    return {error: null}
                }
            } catch {
                return {error: 'Could not reach the server'}
            }
        }, 
        {error: null}
    )
    return(
        <>
            <div className='min-h-screen flex items-center justify-center p-4'>
                
                <div className='w-full max-w-md p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-5'>

                    <h1 className='text-2xl font-bold text-blue-400'>Login</h1>
                    <form action={formAction} className='space-y-4'>
                        <label htmlFor='username' className='block text-sm mb-1 text-slate-300'>Username: </label>
                        <input name='username' type='text' id='username' className='w-full border border-slate-700 bg-slate-950 rounded px-3 py-2 text-white'/>
                        <label htmlFor='password' className='block text-sm mb-1 text-slate-300'>Password: </label>
                        <input name='password' type='password' id='password' className='w-full border border-slate-700 bg-slate-950 rounded px-3 py-2 text-white'/>
                        <button disabled={isPending} type='submit' className='w-full rounded px-4 py-2 font-medium bg-blue-600 hover:bg-blue-500 text-white'>Log in</button>
                        <Link to='/register' className='text-blue-400 hover:underline'> Create an account </Link>
                        {state.error && <p className='text-sm text-rose-400'>{state.error}</p>}
                    </form>

                </div>
                
            </div>
            
        </>
    )
}