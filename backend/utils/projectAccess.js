export const isProjectMember = (project, userId) => {
  const uid = userId.toString();
  return (
    project.owner.toString() === uid ||
    project.members.some((m) => m.toString() === uid || m._id?.toString() === uid)
  );
};

export const canManageProject = (project, user) => {
  if (user.role === 'admin') return true;
  return project.owner.toString() === user._id.toString();
};
