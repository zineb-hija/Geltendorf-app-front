import gql from 'graphql-tag';

export const CONSUL_REGISTER_USER = gql`
  mutation registerUser(
    $username: String!
    $email: String!
    $password: String!
    $passwordConfirmation: String!
    $termsOfService: Boolean!
  ) {
    registerUser(
      username: $username
      email: $email
      password: $password
      passwordConfirmation: $passwordConfirmation
      termsOfService: $termsOfService
    ) {
      id
      email
    }
  }
`;
