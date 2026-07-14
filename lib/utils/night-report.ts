import type { AIConversation, HealthLog, Meal, Member, NightReportItem } from '../../types';

export function generateNightReportItems(params: {
  conversations: AIConversation[];
  healthLogs: HealthLog[];
  meals: Meal[];
  members: Member[];
}): NightReportItem[] {
  const { conversations, healthLogs, members } = params;
  const items: NightReportItem[] = [];
  const memberMap = new Map(members.map((member) => [member.id, member]));

  const patterns = [
    {
      regex: /bored of|don't like anymore|tired of/i,
      type: 'preference_change' as const,
      action: 'Ask the family whether they want a swap in the next meal plan.',
    },
    {
      regex: /not eating well|feeling sick|not feeling great/i,
      type: 'health_mention' as const,
      action: 'Check in on their wellbeing and suggest a lighter meal tomorrow.',
    },
    {
      regex: /visiting|coming over|birthday|coming Friday|coming Saturday/i,
      type: 'event' as const,
      action: 'Plan for extra guests or a celebration meal.',
    },
  ];

  conversations.forEach((conversation, index) => {
    if (!conversation.content) return;

    for (const pattern of patterns) {
      if (pattern.regex.test(conversation.content)) {
        const member = memberMap.get(conversation.member_id);
        const description = member
          ? `${member.name}: ${conversation.content.trim()}`
          : conversation.content.trim();
        const suggestedAction = pattern.type === 'event'
          ? 'Plan a flexible meal option for the extra guest or celebration.'
          : pattern.action;

        items.push({
          id: `${Date.now()}-${index}`,
          type: pattern.type,
          description,
          affected_member_id: conversation.member_id,
          suggested_action: suggestedAction,
        });
        break;
      }
    }
  });

  healthLogs.forEach((log) => {
    const member = memberMap.get(log.member_id);
    if (!member) return;

    if (log.water_ml === 0) {
      items.push({
        id: `${Date.now()}-${items.length}`,
        type: 'inactive_member',
        description: `${member.name} hasn't logged water today`,
        affected_member_id: log.member_id,
        suggested_action: 'Remind them to log water and aim for their daily goal.',
      });
    }
  });

  return items;
}
