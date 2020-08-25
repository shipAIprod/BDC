<template>
  <section class="swpoll-footer">
    <div class="swpoll-powered">
      <p>Powered by</p>
      <img alt="Swift" src="./../assets/swift-wh.svg">
    </div>
  </section>
</template>

<script>
export default {
  name: 'PoweredBy',
  props: {
  }
}
</script>

<style scoped lang="scss">
.swpoll-footer {
  flex: 0 0 auto;
  /* opacity: 0; */
  transition: .7s ease-out;
  margin: 16px auto 0;
}
.swpoll-powered {
  padding: 8px 0;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  opacity: .5;

  p {
    font-weight: 400;
    margin: 0;
    line-height: 1.1em;
    font-size: 10px;

    & + img {
      margin-left: 6px;
    }
  }

  img {
    width: 34px;
    height: auto;
    display: inline-block;
  }
}
</style>
