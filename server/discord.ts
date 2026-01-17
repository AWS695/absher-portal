const DISCORD_BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
const DISCORD_CHANNEL_ID = process.env.DISCORD_CHANNEL_ID;

interface RequestData {
  id: string;
  type: string;
  userId: string;
  username?: string;
  data: string;
  createdAt: Date;
}

const REQUEST_TYPE_NAMES: Record<string, string> = {
  vehicle_transfer: "نقل ملكية مركبة",
  remove_reservation: "طلب إزالة حجز",
  driving_license: "طلب رخصة قيادة",
  violation_certificate: "شهادة المخالفات",
};

export async function sendRequestNotification(request: RequestData, username: string): Promise<string | null> {
  if (!DISCORD_BOT_TOKEN || !DISCORD_CHANNEL_ID) {
    console.error("Discord bot token or channel ID not configured");
    return null;
  }

  try {
    const parsedData = JSON.parse(request.data);
    const typeName = REQUEST_TYPE_NAMES[request.type] || request.type;
    
    const embed = {
      title: `طلب جديد: ${typeName}`,
      color: 0x2ecc71,
      fields: [
        { name: "رقم الطلب", value: request.id, inline: true },
        { name: "مقدم الطلب", value: username, inline: true },
        { name: "نوع الطلب", value: typeName, inline: true },
        { name: "تفاصيل الطلب", value: formatRequestData(parsedData), inline: false },
      ],
      timestamp: new Date().toISOString(),
      footer: { text: "منصة أبشر" },
    };

    const components = [
      {
        type: 1,
        components: [
          {
            type: 2,
            style: 3,
            label: "قبول الطلب",
            custom_id: `approve_${request.id}`,
            emoji: { name: "✅" },
          },
          {
            type: 2,
            style: 4,
            label: "رفض الطلب",
            custom_id: `reject_${request.id}`,
            emoji: { name: "❌" },
          },
        ],
      },
    ];

    const response = await fetch(`https://discord.com/api/v10/channels/${DISCORD_CHANNEL_ID}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        embeds: [embed],
        components,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("Failed to send Discord notification:", error);
      return null;
    }

    const message = await response.json();
    return message.id;
  } catch (error) {
    console.error("Error sending Discord notification:", error);
    return null;
  }
}

function formatRequestData(data: Record<string, unknown>): string {
  const lines: string[] = [];
  
  const fieldNames: Record<string, string> = {
    nationalId: "رقم الهوية",
    vehicleNumber: "رقم المركبة",
    newOwnerName: "اسم المالك الجديد",
    reservationNumber: "رقم الحجز",
    reason: "السبب",
    dateOfBirth: "تاريخ الميلاد",
    licenseType: "نوع الرخصة",
    address: "العنوان",
    violationType: "نوع المخالفة",
  };

  for (const [key, value] of Object.entries(data)) {
    if (key === "documents") continue;
    const label = fieldNames[key] || key;
    lines.push(`**${label}:** ${value}`);
  }

  return lines.join("\n") || "لا توجد تفاصيل";
}

export async function updateRequestMessage(messageId: string, status: "approved" | "rejected", reviewerName: string): Promise<void> {
  if (!DISCORD_BOT_TOKEN || !DISCORD_CHANNEL_ID) return;

  try {
    const statusText = status === "approved" ? "✅ تمت الموافقة" : "❌ تم الرفض";
    const color = status === "approved" ? 0x2ecc71 : 0xe74c3c;

    await fetch(`https://discord.com/api/v10/channels/${DISCORD_CHANNEL_ID}/messages/${messageId}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        embeds: [{
          title: statusText,
          description: `تمت المراجعة بواسطة: ${reviewerName}`,
          color,
          timestamp: new Date().toISOString(),
        }],
        components: [],
      }),
    });
  } catch (error) {
    console.error("Error updating Discord message:", error);
  }
}

export async function sendLoginNotification(username: string, method: "discord" | "password", avatar?: string | null): Promise<void> {
  if (!DISCORD_BOT_TOKEN || !DISCORD_CHANNEL_ID) {
    return;
  }

  try {
    const methodText = method === "discord" ? "Discord OAuth" : "اسم المستخدم وكلمة المرور";
    const now = new Date();
    const timeStr = now.toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" });
    const dateStr = now.toLocaleDateString("ar-SA");
    
    const embed = {
      title: "🔐 تسجيل دخول جديد",
      color: 0x5865F2,
      thumbnail: avatar ? { url: avatar } : undefined,
      fields: [
        { name: "👤 المستخدم", value: username, inline: true },
        { name: "🔑 طريقة الدخول", value: methodText, inline: true },
        { name: "🕐 الوقت", value: timeStr, inline: true },
        { name: "📅 التاريخ", value: dateStr, inline: true },
      ],
      timestamp: new Date().toISOString(),
      footer: { text: "منصة أبشر - سجل الدخول" },
    };

    await fetch(`https://discord.com/api/v10/channels/${DISCORD_CHANNEL_ID}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bot ${DISCORD_BOT_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        embeds: [embed],
      }),
    });
  } catch (error) {
    console.error("Error sending login notification:", error);
  }
}

export async function handleInteraction(interaction: any): Promise<{ type: number; data?: any }> {
  if (interaction.type === 3) {
    const customId = interaction.data.custom_id;
    const [action, requestId] = customId.split("_");
    
    if (action === "approve" || action === "reject") {
      const { storage } = await import("./storage");
      const status = action === "approve" ? "approved" : "rejected";
      
      const discordUser = interaction.member?.user || interaction.user;
      const discordId = discordUser?.id;
      const discordUsername = discordUser?.username || "Unknown";
      
      let reviewer = discordId ? await storage.getUserByDiscordId(discordId) : null;
      
      if (!reviewer || (reviewer.role !== "admin" && reviewer.role !== "reviewer")) {
        return {
          type: 4,
          data: {
            content: "ليس لديك صلاحية لمراجعة الطلبات",
            flags: 64,
          },
        };
      }

      const request = await storage.getRequest(requestId);
      if (!request) {
        return {
          type: 4,
          data: {
            content: "الطلب غير موجود",
            flags: 64,
          },
        };
      }

      if (request.status !== "pending") {
        return {
          type: 4,
          data: {
            content: `هذا الطلب تمت مراجعته مسبقاً: ${request.status === "approved" ? "موافق" : "مرفوض"}`,
            flags: 64,
          },
        };
      }

      await storage.updateRequest(requestId, {
        status,
        reviewedBy: reviewer.id,
        reviewNote: `تمت المراجعة عبر Discord بواسطة ${discordUsername}`,
      });

      await storage.createAuditLog({
        userId: reviewer.id,
        action: `request_${status}`,
        targetId: requestId,
        details: `Request ${status} via Discord by ${discordUsername}`,
      });

      const statusText = status === "approved" ? "تمت الموافقة على" : "تم رفض";
      
      return {
        type: 7,
        data: {
          embeds: [{
            title: status === "approved" ? "✅ تمت الموافقة" : "❌ تم الرفض",
            description: `${statusText} الطلب بواسطة ${discordUsername}`,
            color: status === "approved" ? 0x2ecc71 : 0xe74c3c,
            timestamp: new Date().toISOString(),
          }],
          components: [],
        },
      };
    }
  }

  return { type: 1 };
}
