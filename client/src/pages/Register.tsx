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
            <form action={formAction}>
                <label htmlFor='username'>Username:</label>
                <input name='username' type='text' id='username'/>
                <label htmlFor='password'>Password:</label>
                <input name='password' type='password' id='password' minLength={8}/>
                <button disabled={isPending} type='submit'>Register</button>
                <Link to='/register'> Already have an account? </Link>
                {state.error && <p>{state.error}</p>}
            </form>
        </>
    )
}