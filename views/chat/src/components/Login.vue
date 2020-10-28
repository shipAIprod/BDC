<template>
  <section>
    <div class="v-align">
      <div>
        <form
          @submit="submit"
        >
          <h5>LOGIN</h5>

          <label for="loginName">Name</label>
          <input type="text" id="loginName" v-model="name" />
          <br />
          <label for="loginEmail">Email</label>
          <input type="email" id="loginEmail" v-model="email" />
          <br />
          <button type="submit">Submit</button>
        </form>
      </div>
    </div>
  </section>
</template>

<script>
import { mapActions, mapState } from 'vuex';

export default {
  name: 'Login',
  data() {
    return {
      name: '',
      email: ''
    }
  },
  computed: {
    ...mapState([
    ])
  },
  methods: {
    ...mapActions([
      'loginActiveUser'
    ]),
    submit(e) {
      e.stopPropagation();
      e.preventDefault();

      this.loginActiveUser({
        name: this.name,
        email: this.email
      });
    }
  }
}
</script>

<style scoped lang="scss">
section {
  background: rgba(0,0,0,0.8);
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 10;
}

h5 {
  margin-top: 0;
}

.v-align {
  display: table;
  width: 300px;
  height: 100%;
  margin: 0 auto;

  > div {
    display: table-cell;
    vertical-align: middle;
  }
}

form {
  background: #fff;
  padding: 12px;
}
</style>
