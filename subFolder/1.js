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

function addPromise() {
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
    }, 2000);
  });
}

async function addToFavourite(mailId) {
  try {
    await addPromise();
    const storedInSession =
      JSON.parse(sessionStorage.getItem("favourites")) || [];
    console.log("inside fav", storedInSession);
    const existMail = storedInSession.includes(mailId);
    if (!existMail) {
      storedInSession.push(mailId);
    }
    sessionStorage.setItem("favourites", JSON.stringify(storedInSession));
    renderInbox();
    renderFavourite();
  } catch (error) {
    alert(error);
  }
}

function renderFavourite() {
  const selectedUserId = selectFor.value;
  if (!selectedUserId) return;

  favTable.innerHTML = "";

  const mails = JSON.parse(localStorage.getItem("mails")) || [];
  console.log("mails:- ", mails);
  const users = JSON.parse(localStorage.getItem("users")) || [];
  console.log("users", users);
  const favouriteIds = JSON.parse(sessionStorage.getItem("favourites")) || [];
  console.log("printing favIds", favouriteIds);

  const favMails = mails.filter(
    (mail) => mail.toUserId == selectedUserId && favouriteIds.includes(mail.id),
  );
  console.log("arr of fav", favMails);
  favMails.forEach((mail) => {
    const fromUser = users.find((u) => u.id == mail.fromUserId);

    const row = document.createElement("tr");
    row.style.fontWeight = mail.isRead ? "normal" : "bold";

    row.innerHTML = `
      <td>${fromUser?.userName}</td>
      <td>${mail.subject}</td>
      <td>${mail.message}</td>
      <td>
        <button onclick="toggleRead(${mail.id})">
          ${mail.isRead ? "Unread" : "Read"}
        </button>
      </td>
      <td>
        <button onclick="removeFromFavourite(${mail.id})">
          Unfavourite
        </button>
      </td>
    `;

    favTable.appendChild(row);
  });
}

renderFavourite();

async function removeFromFavourite(mailId) {
  try {
    await addPromise();
    const favourites = JSON.parse(sessionStorage.getItem("favourites")) || [];

    const updated = favourites.filter((id) => id !== mailId);

    sessionStorage.setItem("favourites", JSON.stringify(updated));

    renderInbox();
    renderFavourite();
  } catch (error) {
    alert(error);
  }
}

const renderInbox = () => {
  if (!selectFor) {
    alert("select for not found");
    return;
  }
  const selectForUser = selectFor.value;
  if (!selectForUser) return;
  inboxTable.innerHTML = "";
  const savedMails = JSON.parse(localStorage.getItem("mails")) || [];
  const storedUsers = JSON.parse(localStorage.getItem("users")) || [];
  const favouriteIds = JSON.parse(sessionStorage.getItem("favourites")) || [];

  const inboxMails = savedMails.filter(
    (mail) => mail.toUserId == selectForUser && !favouriteIds.includes(mail.id),
  );
  console.log("inboxMails", inboxMails);

  inboxMails.forEach((mail) => {
    console.log("mails", mail);
    const fromUser = storedUsers.find((user) => user.id == mail.fromUserId);
    console.log("fromUser", fromUser);
    const row = document.createElement("tr");
    row.style.fontWeight = mail.isRead ? "normal" : "bold";
    row.innerHTML = `
    <td>${fromUser.userName}</td>
    <td>${mail.subject}</td>
    <td>${mail.message}</td>
    <td>
      <button onclick="toggleRead(${mail.id})">${mail.isRead ? "UnRead" : "Read"}</button>
    </td>
    <td>
    <button onclick="addToFavourite(${mail.id})">
     Favourite
   </button>
    </td>
    `;
    inboxTable.appendChild(row);
  });
};

const toggleRead = async (id) => {
  try {
    await addPromise();
    const savedMails = JSON.parse(localStorage.getItem("mails")) || [];
    const findUser = savedMails.find((data) => data.id == id);
    if (!findUser) return;
    console.log("inside toggleRead", findUser);
    findUser.isRead = !findUser.isRead;
    localStorage.setItem("mails", JSON.stringify(savedMails));

    renderInbox();
    renderFavourite();
  } catch (error) {
    alert(error);
  }
};

const renderFor = () => {
  if (!selectFor) {
    alert("For is not Found");
    return;
  }
  const alreadySelectFor = selectFor.value;
  selectFor.innerHTML = `<option value="">Select</option>`;
  const storedUser = JSON.parse(localStorage.getItem("users")) || [];
  storedUser.forEach((user) => {
    const option = document.createElement("option");
    option.value = user.id;
    option.textContent = user.userName;
    selectFor.appendChild(option);
  });
  if (alreadySelectFor) {
    selectFor.value = alreadySelectFor;
  }
};
renderFor();

const renderTo = () => {
  if (!selectFrom || !selectTo) {
    alert("From or To not found");
    return;
  }
  const selectedFromId = selectFrom.value;
  const selectedToId = selectTo.value;

  selectTo.innerHTML = `<option value="">Select</option>`;

  const users = JSON.parse(localStorage.getItem("users")) || [];

  const filteredUsers = users.filter((user) => user.id != selectedFromId);

  filteredUsers.forEach((user) => {
    const option = document.createElement("option");
    option.value = user.id;
    option.textContent = user.userName;
    selectTo.appendChild(option);
  });

  if (selectedToId && selectedToId !== selectedFromId) {
    selectTo.value = selectedToId;
  }
};

const renderFrom = () => {
  if (!selectFrom) {
    alert("From is not Found!");
    return;
  }

  const selectedFromId = selectFrom.value;
  const selectedToId = selectTo.value;

  selectFrom.innerHTML = `<option value="">Select</option>`;

  const users = JSON.parse(localStorage.getItem("users")) || [];

  const filteredUsers = users.filter((user) => user.id != selectedToId);
  console.log("filteredUsers", filteredUsers);

  filteredUsers.forEach((user) => {
    const option = document.createElement("option");
    option.value = user.id;
    option.textContent = user.userName;
    selectFrom.appendChild(option);
  });

  if (selectedFromId && selectedFromId !== selectedToId) {
    selectFrom.value = selectedFromId;
  }
};

renderFrom();

const saveUser = async (e) => {
  try {
    e.preventDefault();
    await addPromise();
    if (!userForm) {
      alert("User Form is not found");
      return;
    }

    const formData = new FormData(userForm);
    const data = Object.fromEntries(formData.entries());
    const storedUser = JSON.parse(localStorage.getItem("users")) || [];
    const name = data.userName.trim();

    const newUser = {
      id: +new Date(),
      userName: name,
    };
    storedUser.push(newUser);
    localStorage.setItem("users", JSON.stringify(storedUser));
    userForm.reset();
    renderFrom();
    renderFor();
    if (selectFrom.value) {
      renderTo();
    }
  } catch (error) {
    alert(error);
  }
};

const sendMail = async (e) => {
  try {
    e.preventDefault();
    await addPromise();
    if (!composeForm) {
      alert("Send Mail is not Found");
      return;
    }
    const formData = new FormData(composeForm);
    const data = Object.fromEntries(formData.entries());

    const fromUserId = data.fromUser;
    // console.log("inside sendMail-Keval", fromUserId)
    const toUserId = data.toUser;
    const subject = data.subject.trim();
    const message = data.message.trim();

    if (fromUserId == toUserId) {
      alert("From and To userId can\'t be same");
      return;
    }

    if (!subject || !message) {
      alert("Please fill the Subject or Message");
      return;
    }

    const storedMails = JSON.parse(localStorage.getItem("mails")) || [];

    const newMail = {
      id: +new Date(),
      fromUserId,
      toUserId,
      subject,
      message,
      isRead: false,
      // isFavourite: false,
    };

    storedMails.push(newMail);

    localStorage.setItem("mails", JSON.stringify(storedMails));
    renderInbox();
    composeForm.reset();
  } catch (error) {
    alert(error);
  }
};

 