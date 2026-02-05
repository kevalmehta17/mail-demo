const userForm = document.getElementById("userForm");
const addUserBtn = document.getElementById("btnAddUser");
const composeForm = document.getElementById("composeForm");
const selectFrom = document.getElementById("fromSelect");
const selectTo = document.getElementById("toSelect");
const sendMailBtn = document.getElementById("btnSend");
const selectFor = document.getElementById("forSelect");
const inboxTable = document.getElementById("inboxTable");
const favTable = document.getElementById("favTable");
const loading = document.getElementById("circle");



const handleAsync = () => {
  const randomNum = Math.floor(Math.random() * 5);

  loading.classList.add("show");
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (randomNum <= 2) {
        resolve("Promise Resolved");
        loading.classList.remove("show");
      } else {
        reject("Please Try again!");
        loading.classList.remove("show");
      }
    }, 1000);
  });
};
