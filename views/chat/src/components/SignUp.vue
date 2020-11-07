<template>
  <section>
    <div class="form">
      <div class="inner">
        <form>
          <h4>Enter Chat</h4>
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
  background: rgba(255,255,255,0.9);
}

.form {
  display: table;
  width: 300px;
  height: 100%;
  margin: 0 auto;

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

h4 {
  margin: 0;
}

label {
  display: block;
  font-size: 14px;
  margin: 12px 0 6px;
}

input {
  display: block;
  background: #fff;
  border: 1px solid #c8cbd2;
  font-size: 16px;
  font-family: "Poppins";
  -webkit-box-shadow: 0px 6px 12px 0px rgba(95, 103, 109, 0.09);
  box-shadow: var(--input-box-shadow);
  border-radius: 4px;
  display: block;
  width: 100%;
  padding: 12px 15px;
  font-size: 16px;
  height: 40px;
  box-sizing: border-box;
  transition: box-shadow .25s ease-out, 
    border-color .2s;

  @media only screen and (max-width: 768px) {
    padding-left: 10px;
    padding-right: 10px;
  }

  &::placeholder,
  &::-webkit-input-placeholder, 
  :-ms-input-placeholder {
    color: rgb(47,49,56);
  }

  &:focus {
    outline: none;
    border: 1px solid #929aad;
  }
}
</style>
