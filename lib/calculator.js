const factors = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9
};

function calculate(data) {
  let bmr = 10 * data.weight + 6.25 * data.height - 5 * data.age;
  if (data.gender === 'male') {
    bmr = bmr + 5;
  } else {
    bmr = bmr - 161;
  }

  const daily = bmr * factors[data.activity];

  return {
    bmr: Math.round(bmr),
    dailyNeed: Math.round(daily),
    lose: Math.round(daily * 0.85),
    keep: Math.round(daily),
    gain: Math.round(daily * 1.1)
  };
}

module.exports = { calculate, factors };