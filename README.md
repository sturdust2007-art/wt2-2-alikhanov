# Assignment 1

Alizhan Alikhanov, 
Variant 2 - Recipe Book and Meal Planner

This is a calorie calculator made with Node.js without Express. You fill the form, the server checks the data, calculates how many calories you need per day and saves the result to data/history.json.

Formula: BMR = 10 * weight + 6.25 * height - 5 * age, +5 for male and -161 for female. Then BMR is multiplied by the activity level (1.2, 1.375, 1.55, 1.725 or 1.9). Lose weight is -15%, gain weight is +10%.

## How to run

```
npm install
npm test
npm start
```

Then open http://localhost:3000

## Environment variables

PORT - port of the server, default is 3000

## Endpoints

| Method | Path | What it does |
|---|---|---|
| GET | / | form page |
| GET | /style.css | styles |
| POST | /calculate | calculates and shows the result (400 if data is wrong, 413 if body is bigger than 10 KB) |
| GET | /api/calculate | same calculation but returns JSON (400 if data is wrong) |
| GET | /api/history?limit=20 | history in JSON, newest first (limit 1-100) |
| DELETE | /api/history | clears history, returns 204 |
| GET | /about | my name, ID and variant |

Unknown pages return 404, wrong method returns 405 with Allow header.

## Screenshots

Form:
![form](screenshots/form.jpg)

Result:
![result](screenshots/result.jpg)

Error 400:
![error](screenshots/error-400.jpg)

Postman:
![postman](screenshots/postman-api-calculate.jpg)

## Decisions

I made calculator.js a pure function so it is easy to test and I can use it again in A2. In validation I check the string first and only then use Number(), because Number("") gives 0. I put all routes in a Map, so 404 and 405 are checked in one place. Writing to history.json goes through a queue so two requests at the same time don't lose data.