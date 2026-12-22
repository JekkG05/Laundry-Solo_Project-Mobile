export async function bestEffort(tasks: (() => Promise<unknown>)[], timeoutMs = 3500): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      Promise.allSettled(tasks.map(task => Promise.resolve().then(task)))
        .then(results => results.every(r => r.status === 'fulfilled')),
      new Promise<boolean>(resolve => { timer = setTimeout(() => resolve(false), timeoutMs); }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}
