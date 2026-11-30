import {NextRequest, NextResponse} from "next/server";
import {getAuth} from "@/lib/auth";

/**
 * 跨服务验证身份的 API，调用时需要携带以下 Headers:
 * - `Auth-Api-Key`
 * - `cookie`
 */
export async function GET(request: NextRequest) {
  const authApiKey = process.env.AUTH_API_KEY;
  if (authApiKey === undefined) {
    return NextResponse.json({
      status: 500,
      message: "The server's authentication API key missing",
    }, {
      status: 500
    })
  }

  const headers = request.headers
  const credential = headers.get('Auth-Api-Key') ?? ''

  if (credential !== authApiKey) {
    return NextResponse.json({
      status: 403,
      message: "Invalid credential",
    }, {
      status: 403
    })
  }

  const session = await getAuth()?.api.getSession({ headers })

  return NextResponse.json({ status: 200, data: session })
}