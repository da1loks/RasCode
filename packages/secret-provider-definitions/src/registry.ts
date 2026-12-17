import { makeSecretProviderDefinitionRegistry } from "@rascode/secret-provider-core/shared/definition";
import * as OnePassword from "@rascode/secret-provider-onepassword/shared/definition";

export const builtInSecretProviderDefinitions = makeSecretProviderDefinitionRegistry([
  OnePassword.definition,
]);
