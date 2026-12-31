export default function Header() {
    return (
        <>
            <div className='w-full h-10 flex flex-row bg-blue-800 justify-between items-center border-b border-white'>
                <button className='border-r border-white w-10 h-full hover:bg-blue-900 hover:cursor-pointer'>
                    <i className='fa-solid fa-bars'></i>
                </button>
                <h1 className='text-white font-bold text-lg'>Vault Chat App</h1>    
                <button className='border-l border-white w-10 h-full hover:bg-blue-900 hover:cursor-pointer'>
                    <i className='fa-solid fa-circle-user text-2xl'></i>
                </button>
            </div>
        </>
    )
}