import { StackNavigationProp } from '@react-navigation/stack';
import React, { useContext, useState } from 'react';
import { useMutation } from '@apollo/react-hooks';
import { useForm } from 'react-hook-form';
import { Keyboard, StyleSheet } from 'react-native';

import { Button, Input, LoadingModal, RegularText, Touchable, Wrapper } from '../../components';
import { colors, consts, texts } from '../../config';
import { Globaleaks } from '../../helpers';
import { CREATE_GENERIC_ITEM } from '../../queries/genericItem';
import { SettingsContext } from '../../SettingsProvider';

const { EMAIL_REGEX } = consts;

type WhistleblowReportData = {
  body: string;
  email: string;
  file: string;
  title: string;
};

export const WhistleblowReportForm = ({
  navigation,
  setReportCode
}: {
  navigation: StackNavigationProp<any>;
  setReportCode: React.Dispatch<React.SetStateAction<string>>;
}) => {
  const { globalSettings } = useContext(SettingsContext);
  const { whistleblow = {} } = globalSettings;
  const { globaleaks: globaleaksConfig = {} } = whistleblow;
  const { endpoint, form: formConfig = {} } = globaleaksConfig;
  const { contextId, answers: answersConfig = {}, receivers, identityProvided, score } = formConfig;

  const [isLoading, setIsLoading] = useState(false);
  const [configError, setConfigError] = useState<string | null>(null);
  const [createGenericItem] = useMutation(CREATE_GENERIC_ITEM);

  // Check if Globaleaks is configured
  React.useEffect(() => {
    if (!endpoint || !contextId || !answersConfig?.email?.id || !answersConfig?.title?.id || !answersConfig?.body?.id) {
      const missingParts = [];
      if (!endpoint) missingParts.push('endpoint');
      if (!contextId) missingParts.push('contextId');
      if (!answersConfig?.email?.id) missingParts.push('email.id');
      if (!answersConfig?.title?.id) missingParts.push('title.id');
      if (!answersConfig?.body?.id) missingParts.push('body.id');
      
      const error = `Whistleblower nicht konfiguriert. Fehlende: ${missingParts.join(', ')}`;
      console.warn('⚠️', error);
      setConfigError(error);
    }
  }, [endpoint, contextId, answersConfig]);

  const {
    control,
    formState: { errors },
    handleSubmit
  } = useForm({
    defaultValues: {
      body: '',
      email: '',
      // file: '',
      title: ''
    }
  });
  const globaleaks = new Globaleaks(endpoint);

  const onSubmit = async (whistleblowReportData: WhistleblowReportData) => {
    setIsLoading(true);
    Keyboard.dismiss();

    try {
      const hasGlobaleaksConfig = !!(
        endpoint && contextId && answersConfig?.email?.id && answersConfig?.title?.id && answersConfig?.body?.id
      );

      if (hasGlobaleaksConfig) {
        const body = {
          context_id: contextId,
          answers: {
            [answersConfig.email.id]: [
              {
                required_status: answersConfig.email.reportStatus,
                value: whistleblowReportData.email
              }
            ],
            [answersConfig.title.id]: [
              {
                required_status: answersConfig.title.reportStatus,
                value: whistleblowReportData.title
              }
            ],
            [answersConfig.body.id]: [
              {
                required_status: answersConfig.body.reportStatus,
                value: whistleblowReportData.body
              }
            ]
          },
          identity_provided: identityProvided,
          receivers,
          score
        };

        const receipt = await globaleaks.report(body);
        console.log('✅ Whistleblow report submitted (Globaleaks):', receipt);
        setReportCode(receipt);
      } else {
        console.warn('ℹ️ Globaleaks not configured — using fallback createGenericItem');
        const variables = {
          genericType: 'Whistleblow',
          title: whistleblowReportData.title || 'Hinweis',
          payload: {
            email: whistleblowReportData.email || null,
            body: whistleblowReportData.body || ''
          },
          publishedAt: new Date().toISOString()
        } as any;

        const result = await createGenericItem({ variables });
        const newId = result?.data?.createGenericItem?.id;
        if (!newId) throw new Error('Fallback submission failed: missing id');

        console.log('✅ Whistleblow report submitted (GenericItem):', newId);
        setReportCode(String(newId));
      }
    } catch (error) {
      console.error('❌ Whistleblow error:', error);
      alert('Erreur: ' + (error instanceof Error ? error.message : 'Une erreur est survenue'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {configError && (
        <Wrapper noPaddingTop>
          <RegularText style={{ color: 'orange', padding: 12, textAlign: 'center' }}>
            {configError}
          </RegularText>
        </Wrapper>
      )}

      <Wrapper noPaddingTop>
        <Input
          name="email"
          label={`${(texts && texts.whistleblow && texts.whistleblow.inputMail) || 'Ihre E-Mail'}`}
          placeholder={(texts && texts.whistleblow && texts.whistleblow.inputMail) || 'Ihre E-Mail'}
          keyboardType="email-address"
          autoCapitalize="none"
          validate
          rules={{
            pattern: {
              value: EMAIL_REGEX,
              message:
                `${(texts && texts.whistleblow && texts.whistleblow.inputMail) || 'Ihre E-Mail'}${(texts && texts.whistleblow && texts.whistleblow.invalidMail) || ' -Adresse ist nicht gültig.'}`
            }
          }}
          errorMessage={errors.email && errors.email.message}
          control={control}
          disabled={isLoading}
        />
      </Wrapper>

      <Wrapper noPaddingTop>
        <Input
          name="title"
          label={`${(texts && texts.whistleblow && texts.whistleblow.inputTitle) || 'Titel'} *`}
          placeholder={(texts && texts.whistleblow && texts.whistleblow.inputTitle) || 'Titel'}
          validate
          rules={{
            required: `${(texts && texts.whistleblow && texts.whistleblow.inputTitle) || 'Titel'} ${(texts && texts.whistleblow && texts.whistleblow.inputErrorText) || 'muss ausgefüllt werden'}`
          }}
          errorMessage={errors.title && errors.title.message}
          control={control}
          disabled={isLoading}
        />
      </Wrapper>

      <Wrapper noPaddingTop>
        <Input
          name="body"
          label={`${(texts && texts.whistleblow && texts.whistleblow.inputDescription) || 'Beschreibung'} *`}
          placeholder={(texts && texts.whistleblow && texts.whistleblow.inputDescription) || 'Beschreibung'}
          validate
          multiline
          rules={{
            required: `${(texts && texts.whistleblow && texts.whistleblow.inputDescription) || 'Beschreibung'} ${(texts && texts.whistleblow && texts.whistleblow.inputErrorText) || 'muss ausgefüllt werden'}`
          }}
          errorMessage={errors.body && errors.body.message}
          control={control}
          disabled={isLoading}
        />
      </Wrapper>

      {/* <Wrapper noPaddingTop>
        <Input
          name="file"
          label={texts.whistleblow.inputFile}
          placeholder={texts.whistleblow.inputFile}
          validate
          errorMessage={errors.file && errors.file.message}
          control={control}
        />
      </Wrapper> */}

      <Wrapper noPaddingTop>
        <Button
          onPress={handleSubmit(onSubmit)}
          title={(texts && texts.whistleblow && texts.whistleblow.send) || 'Senden'}
          disabled={isLoading}
        />

        <Touchable onPress={() => (isLoading ? null : navigation.goBack())}>
          <RegularText primary center>
            {(texts && texts.whistleblow && texts.whistleblow.abort) || 'Abbrechen'}
          </RegularText>
        </Touchable>
      </Wrapper>

      <LoadingModal loading={isLoading} />
    </>
  );
};
