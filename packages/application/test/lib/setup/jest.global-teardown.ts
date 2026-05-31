import { testContainers } from './test-containers';

export default async () => {
  const { postgres } = await testContainers;
  await postgres.stop();
};
