//Vault 
import { useEffect, useState } from 'react';

export default function HealthStatus() {
    const [info, setInfo] = useState<string>('')
    const [error, setError] = useState<string | null>(null)
    useEffect(()=>{
        async function loadResponse() {
            try {
                const res = await fetch('http://localhost:3000/health')
                if (!res.ok) {
                    throw new Error(`HTTP ${res.status}`)
                }
                const data = await res.json()
                if (data) {
                    setInfo(JSON.stringify(data, null, 2))
                }
            } catch(err) {
                if (err instanceof Error) {
                    setError(err.message)
                } else {
                    setError(String(err))}
            }   
        }
        loadResponse()
    }, [])
    if (error) {
        console.log(error)
        return (<>
            <p>Error: {error}</p>
        </>)
    }
    console.log(info)
    return (
        <>
            <p> Info: {info}</p>
        </>
    )
}





