<script>
  // Simple website database
  const database = {
    users: JSON.parse(localStorage.getItem("users")) || [],

    saveUser(name, email) {
      const user = {
        id: Date.now(),
        name: name,
        email: email
      };

      this.users.push(user);
      localStorage.setItem("users", JSON.stringify(this.users));
      return user;
    },

    getUsers() {
      return this.users;
    }
  };

  // Example: save a user
  database.saveUser("Test User", "test@email.com");

  // Example: view all users
  console.log(database.getUsers());
</script>