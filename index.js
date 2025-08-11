require('dotenv').config();
const Discord = require('discord.js');
const RSSParser = require('rss-parser');

const parser = new RSSParser({
  headers: { 'User-Agent': 'Mozilla/5.0 (Discord Bot by Ayman)' }
});

const client = new Discord.Client({
  intents: [
    Discord.GatewayIntentBits.Guilds,
    Discord.GatewayIntentBits.GuildMessages,
  ],
});

let lastNews = {
  palestine: '',
  gaza: '' 
};

async function checkAndSendNews(feedUrl, lastTitleKey, embedTitle, embedColor) {
  try {
    const safeUrl = encodeURI(feedUrl);
    const feed = await parser.parseURL(safeUrl);
    const latest = feed.items[0];
    if (!latest) return;

    if (latest.title !== lastNews[lastTitleKey]) {
      lastNews[lastTitleKey] = latest.title;

      const embed = new Discord.EmbedBuilder()
        .setTitle(embedTitle)
        .setDescription(latest.title)
        .setURL(latest.link)
        .setColor(embedColor)
        .setFooter({ text: 'dev by zain & Ayman' })
        .setTimestamp();

      const channelIds = process.env.CHANNEL_IDS.split(',').map(id => id.trim());

      for (const channelId of channelIds) {
        try {
          const channel = await client.channels.fetch(channelId);
          if (channel) {
            await channel.send({
              content: process.env.MENTION_ROLE || '@everyone',
              embeds: [embed]
            });
          }
        } catch (err) {
          console.error(`Failed to send news to channel ${channelId}:`, err);
        }
      }
    }
  } catch (err) {
    console.error(`Error fetching RSS from ${feedUrl}:`, err.message);
  }
}

client.once('ready', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);

  
  setInterval(() => {
    checkAndSendNews(
      process.env.RSS_PALESTINE,
      'palestine',
      '📰 آخر أخبار فلسطين',
      0x0099FF
    );
  }, 60 * 1000);


  setInterval(() => {
    checkAndSendNews(
      process.env.RSS_GAZA,
      'gaza',
      '📰 آخر أخبار غزة',
      0xFF0000
    );
  }, 120 * 1000);
});

client.login(process.env.TOKEN);
