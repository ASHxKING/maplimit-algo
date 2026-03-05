function mapLimit(items, limit, asyncFn) {
  const results = [];
  let index = 0;
  let active = 0;

  return new Promise((resolve, reject) => {
    function runNext() {
      // If everything started AND nothing is running → we're done
      if (index >= items.length && active === 0) {
        resolve(results);
        return;
      }

      // Fill free slots
      while (active < limit && index < items.length) {
        const currentIndex = index;        // remember where to store result
        const item = items[index++];       // take next item
        active++;                          // occupy a slot

        Promise.resolve(asyncFn(item))
          .then(res => {
            results[currentIndex] = res;   // keep original order
          })
          .catch(reject)
          .finally(() => {
            active--;                      // free the slot
            runNext();                     // try to start the next task
          });
      }
    }

    runNext(); // kick things off
  });
}
