import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET() {
  const supabase = createRouteHandlerClient({ cookies })
  
  const { data, error } = await supabase
    .from('motivational_quotes')
    .select('*')
    .eq('is_active', true)
  
  if (error) {
    return NextResponse.json({ 
      quote: "El éxito es la suma de pequeños esfuerzos repetidos día tras día.",
      author: "Robert Collier" 
    })
  }
  
  const randomQuote = data[Math.floor(Math.random() * data.length)]
  
  return NextResponse.json(randomQuote || {
    quote: "El éxito es la suma de pequeños esfuerzos repetidos día tras día.",
    author: "Robert Collier"
  })
}