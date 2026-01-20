import { cookies } from "next/headers"

export const setCookies = async (type:'access'|'refresh',token:string) => {
    const name = type === 'access' ? 'accessToken' : 'refreshToken'
    const cookieConfig = {
        domain:"api.localhost",
        httpOnly:true,
        secure:process.env.NODE_ENV === 'production',
        sameSite:'strict' as const,
        path:'/',
        maxAge:type === 'access' ? 15 * 60 : 7 * 24 * 60 * 60
    }

    const cookieStore = await cookies()

    cookieStore.set(name,token,cookieConfig)
}

export const deleteCookies = async () => {
    const cookieStore = await cookies()
    cookieStore.delete('accessToken')
    cookieStore.delete('refreshToken')
}

export const setCookiesFromResponse = async (setCookieHeader: string[] | undefined) => {
  console.log(setCookieHeader)
    if (!setCookieHeader) return;
  
    const cookieStore = await cookies();
  
    setCookieHeader.forEach((cookieStr) => {
      const parts = cookieStr.split(';');
      const [nameValue, ...attrs] = parts;
      const [name, value] = nameValue.split('=');
  
      if (!name || !value) return;
  
      // Default config
      const options: any = {
        httpOnly: false,
        secure: false,
        path: '/',
        sameSite: 'lax', // Default fallback
      };
  
      attrs.forEach((attr) => {
        const [key, val] = attr.trim().split('=');
        const lowerKey = key.toLowerCase();
  
        if (lowerKey === 'httponly') {
          options.httpOnly = true;
        } else if (lowerKey === 'secure') {
          options.secure = true;
        } else if (lowerKey === 'path') {
          options.path = val;
        } else if (lowerKey === 'domain') {
          options.domain = val;
        } else if (lowerKey === 'samesite') {
           // lowercase samesite value for comparison, but Next.js expects specific casing or lowercase usually works
           const lowerVal = val.toLowerCase();
           if (['strict', 'lax', 'none'].includes(lowerVal)) {
               options.sameSite = lowerVal as 'strict' | 'lax' | 'none';
           }
        } else if (lowerKey === 'max-age') {
          options.maxAge = parseInt(val, 10);
        } else if (lowerKey === 'expires') {
           // cookies().set takes expires as number (timestamp) or Date object
           options.expires = new Date(val);
        }
      });
  
      cookieStore.set(name, value, options);
    });
  };