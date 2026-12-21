import { useAuth } from "../context/AuthContext"

export default function Rooms() {
    const { user, loading } = useAuth()
    console.log({ user, loading })
    return(
        <>
            <h1>Rooms</h1>
        </>
    )
}