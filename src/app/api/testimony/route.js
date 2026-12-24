import Testimony from '@/models/Testimony.model';
import { connectToDB } from '@/utils/database'
import { jsonRes } from '@/utils/stringifyResponse'
import { isCloudinaryUrl } from '@/utils/helpers'

export const dynamic = 'force-dynamic';


export async function OPTIONS(request) {
    return new Response(null, {
        status: 200,
        headers: {
            'Access-Control-Allow-Origin': 'https://thearenaofchampions.org', // Or your frontend URL
            'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        },
    });
}


// Public: the "Share your testimony" form on the homepage. Goes live immediately.
export async function POST(request) {
    const body = await request.json().catch(() => ({}));
    const by = typeof body.by === 'string' ? body.by.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!by || !message) {
        return new Response(jsonRes({ msg: "Fields can't be empty" }), { status: 400 })
    }
    if (by.length > 120 || message.length > 5000) {
        return new Response(jsonRes({ msg: "That's a little too long. Please shorten it." }), { status: 400 })
    }
    const file = isCloudinaryUrl(body.file) ? body.file : undefined;

    try {
        await connectToDB();
        await Testimony.create({
            by,
            message,
            fileLink: file,
            filePublicId: file && typeof body.publicId === 'string' ? body.publicId : undefined,
        });
        return new Response(jsonRes({ msg: "success" }), { status: 200 })
    } catch (error) {
        console.error("Testimony not saved:", error.message)
        return new Response(jsonRes({ msg: "Something went wrong. Please try again." }), { status: 500 })
    }
}


// Public: everything the dashboard hasn't hidden.
export async function GET() {
    try {
        await connectToDB();
        const res = await Testimony.find({ hidden: { $ne: true } }).select('-hidden').sort({ createdAt: -1 });
        return new Response(jsonRes({ msg: "success", res }), { status: 200 })
    } catch (error) {
        console.error("Testimonies not loaded:", error.message)
        return new Response(jsonRes({ msg: "Unable to load testimonies" }), { status: 500 })
    }
}
