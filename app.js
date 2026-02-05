const getMails = () =>
  JSON.parse(localStorage.getItem("mails")) || [];

const getUsers = () =>
  JSON.parse(localStorage.getItem("users")) || [];

const getFavouriteIds = () =>
  JSON.parse(sessionStorage.getItem("favourites")) || [];


const addToFavourite = async (mailId) => {
  try {
    await handleAsync();
    const storedInSession =
      JSON.parse(sessionStorage.getItem("favourites")) || [];
    const existMail = storedInSession.includes(mailId);
    if (!existMail) {
      storedInSession.push(mailId);
      sessionStorage.setItem("favourites", JSON.stringify(storedInSession));
    }
    renderInbox();
    renderFavourite();
  } catch (error) {
    alert(error);
  }
};
// helper fn
const renderTable = (iterableData, table, users, actionRenderer) => {
  iterableData.forEach((mail) => {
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
      ${actionRenderer(mail)}
      </td>
    `;
    table.appendChild(row);
  });
};


const renderFavourite = () => {
  const selectedUserId = selectFor?.value;
  if (!selectedUserId) return;

  favTable.innerHTML = "";

  const mails = getMails();
  const users = getUsers();
  const favouriteIds = getFavouriteIds();

  const favMails = mails.filter(
    (mail) => mail.toUserId == selectedUserId && favouriteIds.includes(mail.id),
  );
renderTable(favMails, favTable, users, mail => `
  <button onclick="removeFromFavourite(${mail.id})">
    Unfavourite
  </button>
`);
};

renderFavourite();

const removeFromFavourite = async (mailId) => {
  try {
    await handleAsync();
    const favourites = getFavouriteIds();

    const updated = favourites.filter((id) => id !== mailId);

    sessionStorage.setItem("favourites", JSON.stringify(updated));

    renderInbox();
    renderFavourite();
  } catch (error) {
    alert(error);
  }
};

const renderInbox = () => {
  if (!selectFor) {
    alert("select for not found");
    return;
  }
  const selectForUser = selectFor?.value;
  if (!selectForUser) return;
  inboxTable.innerHTML = "";
  const savedMails = getMails();
  const storedUsers = getUsers();
  const favouriteIds = getFavouriteIds();

  const inboxMails = savedMails.filter(
    (mail) => mail.toUserId == selectForUser && !favouriteIds.includes(mail.id),
  );
  renderTable(inboxMails, inboxTable, storedUsers, mail => `
  <button onclick="addToFavourite(${mail.id})">
    Favourite
  </button>
`);
};

const toggleRead = async (id) => {
  try {
    await handleAsync();
    const mails = getMails();
    const findUser = mails.find((data) => data.id == id);
    if (!findUser) return;
    findUser.isRead = !findUser.isRead;
    localStorage.setItem("mails", JSON.stringify(mails));

    renderInbox();
    renderFavourite();
  } catch (error) {
    alert(error);
  }
};
// Helper fn
const renderOptions = (iterableData, toAdd) => {
  iterableData.forEach((user) => {
    const option = document.createElement("option");
    option.value = user.id;
    option.textContent = user.userName;
    toAdd.appendChild(option);
  });
};

const renderFor = () => {
  if (!selectFor) {
    alert("For is not Found");
    return;
  }
  const alreadySelectFor = selectFor?.value;
  selectFor.innerHTML = `<option value="">Select</option>`;
  const users = getUsers();

  renderOptions(users, selectFor);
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
  const selectedFromId = selectFrom?.value;
  const selectedToId = selectTo?.value;

  selectTo.innerHTML = `<option value="">Select</option>`;

  const users = getUsers()
  const filteredUsers = users.filter((user) => user.id != selectedFromId);

  renderOptions(filteredUsers, selectTo);
  if (selectedToId && selectedToId !== selectedFromId) {
    selectTo.value = selectedToId;
  }
};

const renderFrom = () => {
  if (!selectFrom) {
    alert("From is not Found!");
    return;
  }

  const selectedFromId = selectFrom?.value;
  const selectedToId = selectTo?.value;

  selectFrom.innerHTML = `<option value="">Select</option>`;

  const users = getUsers();

  const filteredUsers = users.filter((user) => user.id != selectedToId);

  renderOptions(filteredUsers, selectFrom);
  if (selectedFromId && selectedFromId !== selectedToId) {
    selectFrom.value = selectedFromId;
  }
};

renderFrom();

const saveUser = async (e) => {
  try {
    e.preventDefault();
    if (!userForm) {
      alert("User Form is not found");
      return;
    }

    const formData = new FormData(userForm);
    const data = Object.fromEntries(formData.entries());
    const users = getUsers();
    const name = data.userName?.trim();
    if (!name) {
      alert("Please Enter the valid userName");
      return;
    }
    await handleAsync();
    const newUser = {
      id: +new Date(),
      userName: name,
    };
    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));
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
    if (!composeForm) {
      alert("Send Mail is not Found");
      return;
    }
    const formData = new FormData(composeForm);
    const data = Object.fromEntries(formData.entries());

    const fromUserId = data.fromUser;
    const toUserId = data.toUser;
    const subject = data.subject?.trim();
    const message = data.message?.trim();

    if (fromUserId == toUserId) {
      alert("From and To userId can\'t be same");
      return;
    }

    if (!subject || !message) {
      alert("Please fill the Subject or Message");
      return;
    }
    await handleAsync();

    const mails = getMails();

    const newMail = {
      id: +new Date(),
      fromUserId,
      toUserId,
      subject,
      message,
      isRead: false,
    };

    mails.push(newMail);

    localStorage.setItem("mails", JSON.stringify(mails));
    renderInbox();
    composeForm.reset();
    renderFrom();
    renderTo();
  } catch (error) {
    alert(error);
  }
};

