import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
// @ts-expect-error npm import for Deno/Supabase
import { Resend } from "npm:resend";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

serve(async (req) => {
    // Handle CORS preflight requests
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    if (req.method !== "POST") {
        return new Response("Method Not Allowed", {
            status: 405,
            headers: corsHeaders
        });
    }

    try {
        const { name, email } = await req.json();

        const { error } = await resend.emails.send({
            from: "Whiff <hello@whiff.app>",
            to: email,
            subject: "You're on the Whiff Waitlist!",
            html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <title>Welcome to Whiff Waitlist!</title>
          <meta name="color-scheme" content="light only">
          <style>
            body { background: #f8f8fb; color: #222222; font-family: Capriola, Arial, sans-serif; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 18px; box-shadow: 0 4px 24px #0001; padding: 40px 32px 32px 32px; border: 1px solid #e5e7eb; }
            .logo { width: 64px; margin-bottom: 24px; display: block; }
            h1 { color: #222222; font-size: 2rem; margin-bottom: 12px; font-family: Capriola, Arial, sans-serif; }
            .cta { display: inline-block; margin-top: 28px; background: #c9fb03; color: #222222; padding: 14px 36px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 1.1rem; box-shadow: 0 2px 8px #c9fb0333; border: none; }
            .footer { color: #888; font-size: 13px; margin-top: 36px; text-align: center; }
            .magenta { color: #aa0082; }
            .divider { border: none; border-top: 1px solid #e5e7eb; margin: 32px 0 24px 0; }
            @media (max-width: 640px) { .container { padding: 20px 8px; } h1 { font-size: 1.3rem; } }
          </style>
        </head>
        <body>
          <div class="container">
            <img src="https://whiff-scent-seeker.lovable.app/lovable-uploads/white-logo.svg" alt="Whiff Logo" class="logo" />
            <h1>You're on the <span class="magenta">Whiff</span> Waitlist! 🎉</h1>
            <p style="font-size: 1.1rem; margin-bottom: 18px;">Hi <b>${name}</b>,</p>
            <p style="font-size: 1.1rem;">Thank you for joining the <span class="magenta">Whiff</span> waitlist.<br>We'll let you know as soon as we launch so you can discover your perfect scent!</p>
            <a href="https://whiff-scent-seeker.lovable.app/" class="cta">Learn More</a>
            <hr class="divider" />
            <div class="footer">If you have any questions, reply to this email or contact us at <a href="mailto:hello@whiff.app" style="color:#aa0082;">hello@whiff.app</a>.<br>&copy; 2024 Whiff Labs</div>
          </div>
        </body>
      </html>
    `,
        });

        if (error) {
            return new Response(JSON.stringify({ error: error.message }), {
                status: 500,
                headers: corsHeaders
            });
        }

        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: corsHeaders
        });
    } catch (e) {
        return new Response(JSON.stringify({ error: e.message }), { status: 500 });
    }
}); 