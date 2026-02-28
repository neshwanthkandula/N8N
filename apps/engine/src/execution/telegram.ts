import { telegramProps } from "../engine";
import { parseData } from "../lib/functions";

export async function executeTelegram(config : telegramProps, Data : Record<string, any>){
    const { botToken , chatId, text} = config;

    if(!botToken || !chatId || !text){
         throw new Error( `missing fields`);
    }

    const url = `https://api.telegram.org/bot${botToken}/sendMessage`;

    const Text = parseData(text, Data);
    const response = await fetch(url, {
        method: "POST",
        headers: {
        "Content-Type": "application/json",
        },
        body: JSON.stringify({
            chat_id: chatId,
            text : Text
        }),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
        `Telegram API error: ${JSON.stringify(data)}`
        );
    }

    return data;
}