import axios from "axios"
import { NextResponse } from "next/server"



export async function GET(){
    try {
        
        const res = await axios.get('https://jsonplaceholder.typicode.com/posts')

        return NextResponse.json(res.data,{
            status:200
        })
    } catch (error) {
        console.log("get error ",error)
    }
}
