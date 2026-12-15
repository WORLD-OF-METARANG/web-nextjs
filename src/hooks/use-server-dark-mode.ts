import { cookies } from "next/headers"

const getServerDarkMode = async (defaultTheme: string = "dark") => {    
    return (await cookies()).get('theme')?.value ?? defaultTheme
}

export default getServerDarkMode