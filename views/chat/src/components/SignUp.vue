<template>
  <section>
    <div class="form">
      <div class="inner">
        <form>
          <label for="signUpFullName">Full Name</label>
          <input type="text" autocomplete="name" id="signUpFullName" name="name" placeholder="Full Name" required />
          <label for="signUpEmail">Email Address</label>
          <input type="text" autocomplete="email" id="signUpEmail" name="email" placeholder="Email Address" />
          <button type="submit">Sign up</button>
        </form>
      </div>
    </div>
  </section>
</template>

<script>
export default {
  name: 'SignUp',
  components: {
  },
  computed: {
  }
}
</script>

<style scoped lang="scss">
section {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
}

.form {
  display: table;
  width: 400px;
  height: 100%;

  > .inner {
    display: table-cell;
    vertical-align: middle;
  }
}

form {
  background: #fff;
  padding: 12px 16px;
  border-radius: 5px;
  box-shadow: 0 4px 16px rgba(60, 40, 40, 0.12);
}
</style>
