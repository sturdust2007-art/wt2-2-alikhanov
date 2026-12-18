# WT2 Assignment 2

Alizhan Alikhanov, 253757
Variant 2 - Recipe Book and Meal Planner

This is a recipe book made with Express 5 and EJS. You can add, view, edit and delete recipes, search and sort them. The calorie calculator from Assignment 1 is also here. Recipes are saved in data/recipes.json.

## How to run

```
npm install
npm test
npm start
```

Then open http://localhost:3000

## Environment variables

PORT - port of the server, default is 3000

## Pages

| Method | Path | What it does |
|---|---|---|
| GET | / | home page |
| GET | /recipes | list with search, filter and sort |
| GET | /recipes/new | empty form |
| POST | /recipes | creates a recipe, 303 to its page (400 or 409 shows the form with errors) |
| GET | /recipes/:id | one recipe |
| GET | /recipes/:id/edit | form with the recipe data |
| POST | /recipes/:id | updates a recipe, 303 to its page (400 or 409 shows the form with errors) |
| POST | /recipes/:id/delete | deletes a recipe, 303 to the list |
| GET | /calculator | calorie calculator |
| GET | /about | my name, ID and variant |

List parameters: q (search in title and steps), cuisine, sort (title or cookTimeMin), order (asc or desc). Wrong values return 400.

## API

| Method | Path | What it does |
|---|---|---|
| GET | /api/recipes | list in JSON, same parameters as the page |
| GET | /api/recipes/:id | one recipe in JSON |
| GET | /api/calculate | calculator in JSON |

Unknown pages and recipes return 404. For /api/ errors are in JSON.

## Business rule

Two recipes can't have the same title, uppercase and lowercase are the same. It is checked in services/recipes.service.js when a recipe is created or updated. If the title is taken, the server returns 409 and shows the message on the form.

## Screenshots

List with filters:
![list](screenshots/list.jpg)

Form with errors:
![form](screenshots/form-errors.jpg)

Recipe page:
![details](screenshots/details.jpg)

404:
![404](screenshots/not-found.jpg)

Script test, the title is shown as text and there is no alert:
![script](screenshots/script-test.jpg)

## Decisions

The code is divided into routes, controllers, services and models, so in A3 only the model should change for PostgreSQL. One validate function checks the form, the list parameters and the calculator, only the schema is different. The service does not know about status codes, it throws a Conflict error and the error handler turns it into 409. After a successful POST I use a 303 redirect, so refreshing the page does not create the recipe again.
