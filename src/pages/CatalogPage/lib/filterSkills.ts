import type { HomeSkill, HomeUser } from "@/widgets/HomeSections/lib/types";

export function filterSkills(
  users: HomeUser[],
  skills: HomeSkill[],
  searchQuery: string,
): HomeUser[] {
  if(!searchQuery.trim()) {
    return users;
  }
  const lowerQuery= searchQuery.toLowerCase();

  const matchingSkills = skills.filter((skill) => skill.title.toLowerCase().includes(lowerQuery));
  const matchingSkillIds = matchingSkills.map((skill) => skill.id);

  return users.filter((user) => {
    const hasTeachSkill = user.skills.some((skillId) => matchingSkillIds.includes(skillId));
    const hasWantToLearnSkill = user.wantsToLearn.some((skillName) => skillName.toLowerCase().includes(lowerQuery));

    return hasTeachSkill || hasWantToLearnSkill;
  })
}
