const TIMEZONES = [
  'UTC',
  'Europe/Berlin', // +1/+2 (DST)
  'America/Los_Angeles', // -8/-7 (DST)
  'Asia/Kolkata', // +5:30
  'Pacific/Auckland' // +12/+13, local date runs ahead of UTC
];

// Runs the given suite body once per time zone by switching process.env.TZ at runtime.
module.exports = function withTimezones(suite) {
  TIMEZONES.forEach((tz) => {
    describe(`in time zone ${tz}`, function () {
      let originalTZ;

      before(function () {
        originalTZ = process.env.TZ;
        process.env.TZ = tz;
      });
      after(function () {
        if (originalTZ === undefined) delete process.env.TZ;
        else process.env.TZ = originalTZ;
      });

      suite(tz);
    });
  });
};
