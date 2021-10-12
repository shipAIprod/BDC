<template>
  <section>
    <div class="bg"></div>
    <div class="form">
      <div class="img"></div>
      <form ref="signUpForm" @submit="submit">
        <div>
          <h2 v-if="group === 'bbl'">Welcome to Ford <span>Gameday Trivia</span>!</h2>
          <label for="signUpName" v-if="formFields.includes('name')" v-html="nameLabel">
          </label>
          <input
            v-if="formFields.includes('name')"
            ref="signUpName"
            type="text"
            pattern="\S(?:\s*\S){0}.*\S"
            title="Name must be at least 2 characters"
            autocomplete="name"
            id="signUpName"
            name="name"
            v-model="signUpName"
            placeholder="Enter username..."
            required
          />

          <label for="signUpEmail" v-if="formFields.includes('email')">Email Address</label>
          <input
            v-if="formFields.includes('email')"
            type="text"
            autocomplete="email"
            pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
            title="Email address must be valid"
            id="signUpEmail"
            name="email"
            placeholder="Email Address"
            v-model="signUpEmail"
            required
          />

          <label for="signUpBirthday" v-if="formFields.includes('birthday')">Birthday</label>
          <input
            v-if="formFields.includes('birthday')"
            type="date"
            autocomplete="birthday"
            title="Birthday must be valid"
            id="signUpBirthday"
            name="birthday"
            placeholder="Birthday"
            v-model="signUpBirthday"
            required
          />

          <label for="signUpPassword" v-if="formFields.includes('password')">Password</label>
          <input
            v-if="formFields.includes('password')"
            type="password"
            autocomplete="password"
            id="signUpPassword"
            name="password"
            placeholder="Password"
            v-model="signUpPassword"
            required
          />
        </div>

        <button type="submit" :disabled="processing">
          <span class="spinner" v-if="processing">
            <fa-icon
              icon="spinner"
              size="1x"
              :spin="true"
            />
          </span>
          Submit
        </button>
      </form>
    </div>
  </section>
</template>

<script>

import { mapActions, mapMutations, mapState } from 'vuex';
import Vue from 'vue';

export default {
  name: 'SignUp',
  components: {
  },
  data() {
    return {
      processing: false
    }
  },
  computed: {
    ...mapState('voter', [
      'formFields',
      'name',
      'email',
      'password',
      'birthday',
      'accountName'
    ]),
    ...mapState('poll', [
      'group'
    ]),
    signUpName: {
      get() {
        return this.name;
      },
      set(value) {
        this.setName(value);
      }
    },
    signUpEmail: {
      get() {
        return this.email;
      },
      set(value) {
        this.setEmail(value);
      }
    },
    signUpPassword: {
      get() {
        return this.password;
      },
      set(value) {
        this.setPassword(value);
      }
    },
    signUpBirthday: {
      get() {
        return this.birthday;
      },
      set(value) {
        this.setBirthday(value);
      }
    },
    nameLabel: function () {
      return this.group === 'bbl' ? `Enter the username <br> you entered in the prior step.` : 'Name';
    }
  },
  methods: {
    ...mapMutations('voter', [
      'setRegistrationType',
      'setName',
      'setEmail',
      'setPassword',
      'setBirthday'
    ]),
    ...mapActions('voter', [
      'signup'
    ]),
    async submit(e) {
      e.preventDefault();
      if (!this.$refs.signUpForm.checkValidity() || this.processing) {
        return;
      }
      this.processing = true;
      try {
        await this.signup({
          name: this.signUpName,
          email: this.signUpEmail.length ? this.signUpEmail : undefined,
          password: this.signUpPassword.length ? this.signUpPassword : undefined,
          birthday: this.signUpBirthday.length ? this.signUpBirthday : undefined,
          accountName: this.accountName
        });
        this.processing = false;
        window.parent.postMessage({
          auth: true
        }, '*');
      } catch (e) {
        this.processing = false;
        Vue.notify({
          group: 'general',
          title: 'Signup failed',
          type: 'error',
          text: e.message.replace(`${e.name}:`, ''),
          duration: 5000
        });
      }
    },
    async loadIcons() {
      const { library } = await import(/* webpackPrefetch: true */ '@fortawesome/fontawesome-svg-core');
      const { faSpinner } = await import(/* webpackPrefetch: true */ '@fortawesome/free-solid-svg-icons');
      const { FontAwesomeIcon } = await import(/* webpackPrefetch: true */'@fortawesome/vue-fontawesome');
      library.add(faSpinner);
      Vue.component('fa-icon', FontAwesomeIcon);
    }
  },
  async mounted() {
    await this.loadIcons();
    this.setRegistrationType('nameOnly');
    this.$refs.signUpName && this.$refs.signUpName.focus();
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
  background: rgba(255,255,255,1);
}

.form {
  position: relative;
  z-index: 1;
  width: 300px;
  height: 100%;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  max-width: 100%;
  padding: 20px;
  box-sizing: border-box;
}

form {
  background: #fff;
  padding: 16px;
  border-radius: 5px;
  box-shadow: 0 4px 16px rgba(60, 40, 40, 0.12);
}

.notification {
  margin: 12px 0 0 0;
}

h4 {
  margin: 0;
  font-size: 20px;
  line-height: 1;
}

label {
  display: block;
  color: rgba(47, 49, 56, 0.35);
  font-size: 12px;
  margin: 12px 0 2px;
}

input {
  display: block;
  background: #fff;
  border: 1px solid #c8cbd2;
  font-size: 16px;
  font-family: inherit;
  box-shadow: 0px 6px 12px 0px rgba(95, 103, 109, 0.09);
  border-radius: 4px;
  display: block;
  width: 100%;
  padding: 12px 15px;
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

button {
  margin: 14px 0 0 0;
  width: 100%;
  font-size: 16px;
  font-family: inherit;
  text-align: center;
  height: 40px;
  padding: 0 15px;
  color: #fff;
  box-sizing: border-box;
  border-radius: 4px;
  border: 0;
  background: #2bbd7e;
  cursor: pointer;

  .spinner {
    position: relative;
    left: -24px;
    width: 20px;
    margin: 0 -20px 0 0;
  }

  &:disabled {
    cursor: default;
  }
}

.sign-up-enter-active, .sign-up-leave-active {
  transition: all 750ms cubic-bezier(0.230, 1.000, 0.320, 1.000);

  form {
    transition: all 750ms cubic-bezier(0.230, 1.000, 0.320, 1.000);
  }
}

.sign-up-leave-to {
  opacity: 0;

  form {
    transform: scale(0.9);
  }
}

.sign-up-enter {
  form {
    transform: scale(0.9);
  }
}

.fade-enter-active, .fade-leave-active {
  transition: all 250ms cubic-bezier(0.230, 1.000, 0.320, 1.000);
}

.fade-enter, .fade-leave-to {
  opacity: 0;
}

.style-bbl,
.style-veev {

  section {
    z-index: 1000;
    background-repeat: no-repeat;
    background-size: cover;
    text-align: center;
  }

  .bg {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: #102B50;
    background-image: url('../../../../../nextgen/src/assets/ford-gameplay-bg.png');
    z-index: 0;
    background-repeat: no-repeat;
    background-size: cover;
  }

  button {
    background: #1887D6;
    font-weight: 700;
    border-radius: 5px;
    padding: 14px;
    height: auto;

    font-size: 16px;
    color: #FFFFFF;
    letter-spacing: -0.41px;
    text-align: center;
    line-height: 1.3125;

    transition: background 250ms ease-out;

    @media only screen and (min-width: 1140px) {
      font-size: 24px;
    }

    &:hover {
      background: rgba(24, 135, 214, 0.8);
    }

    &:disabled {
      background: rgba(24, 135, 214, 0.5);
    }
  }

  .form {
    min-height: 100%;
    padding: 20px 0;
    width: auto;

    .img {
      flex: 0 1 187px;
      width: 100%;
      background-repeat: no-repeat;
      background-position: center center;
      background-size: auto 100%;
      background-image: url('../../../../../nextgen/src/assets/ford-gameday.png');

      @media only screen and (min-width: 1140px) {
        flex: 0 1 300px;
      }
    }
  }

  form {
    padding: 0 20px;
    width: 380px;
    max-width: 100%;
    background: none;
    box-shadow: inherit;
    border-radius: inherit;

    @media only screen and (min-width: 1140px) {
      width: 580px;
    }
  }

  input {
    background: rgba(4,30,50,0.35);
    border: 1px solid #68BCF5;
    border-radius: 5px;
    padding: 14px;
    margin-top: 12px;
    height: auto;

    font-size: 16px;
    color: #FFFFFF;
    letter-spacing: -0.41px;
    line-height: 1.3125;
    text-align: left;
    box-sizing: border-box;

    transition: border 250ms ease-out;

    @media only screen and (min-width: 1140px) {
      font-size: 24px;
    }

    &:hover,
    &:focus {
      border-color: rgba(24, 135, 214, 0.8);
    }
  }

  h2 {
    font-size: 28px;
    color: #FFFFFF;
    letter-spacing: -0.72px;
    text-align: center;
    font-weight: 700;
    margin-top: 20px;

    @media only screen and (min-width: 1140px) {
      font-size: 42px;
    }

    span {
      white-space: nowrap;
    }
  }

  label {
    font-size: 16px;
    color: #FFFFFF;
    font-weight: 400;
    letter-spacing: -0.41px;
    text-align: center;
    line-height: 1.3125;
    margin-top: 20px;

    @media only screen and (min-width: 1140px) {
      font-size: 24px;
    }
  }
}

</style>
